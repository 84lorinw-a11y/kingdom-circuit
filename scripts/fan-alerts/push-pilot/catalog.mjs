import seed from './catalog-seed.json' with {type:'json'};
import {loadRelease, lookupZip, pacificDay, verifiedRelease} from './catalog-source.mjs';

const origin = 'https://kingdomcircuit.com';
const prepared = new WeakMap();
const ddl = [
  'CREATE TABLE IF NOT EXISTS push_catalog (slot INTEGER PRIMARY KEY CHECK(slot=1), release TEXT NOT NULL, body TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS push_catalog_aliases (alias TEXT PRIMARY KEY, stable TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS push_catalog_lease (slot INTEGER PRIMARY KEY CHECK(slot=1), owner TEXT NOT NULL, expires INTEGER NOT NULL, cursor TEXT NOT NULL DEFAULT \'\')'
];
export {ddl as catalogSchema};
export async function ensureCatalogSchema(env) {
  const db = env.DB;
  if (!prepared.has(db)) {
    const create = db.batch(ddl.map(sql => db.prepare(sql))).catch(error => {prepared.delete(db); throw error;});
    prepared.set(db, create);
  }
  await prepared.get(db);
}
const json = (data, status=200) => Response.json(data, {status,headers:{'cache-control':'no-store'}});
const now = () => Math.floor(Date.now()/1000);
const dateSort = (a,b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title) || a.id.localeCompare(b.id);
function baseline(snapshot) {
  return {...snapshot,shows:snapshot.shows.map(show=>({...show,stable:show.id,added:Object.fromEntries(show.artistPaths.map(path=>[path,0]))}))};
}
const initial = baseline(seed);
async function latest(db) {
  const row = await db.prepare('SELECT body FROM push_catalog WHERE slot=1').first();
  return row ? JSON.parse(row.body) : initial;
}
function preferences(raw, roster) {
  const coordinates=lookupZip(raw?.zip), paths = new Set(roster.map(a=>a.id));
  const selected = Array.isArray(raw?.artistIds) ? [...new Set(raw.artistIds)] : [];
  if(!coordinates || ![25,50,100,150].includes(raw.radius) || !selected.length || selected.length>50 || selected.some(id=>!paths.has(id))) return null;
  return {coordinates, artistIds:new Set(selected),radius:raw.radius};
}
export function validCatalogPreferences(raw, artists=seed.artists) { return Boolean(preferences(raw,artists)); }
function distanceMiles(a,b) {
  const rad = Math.PI/180, dLat = (b.lat-a.lat)*rad, dLon = (b.lon-a.lon)*rad;
  const h = Math.sin(dLat/2)**2 + Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin(dLon/2)**2;
  return 2*3958.7613*Math.asin(Math.sqrt(Math.min(1,h)));
}
export function matchShows(catalog, raw, day=pacificDay()) {
  const selection=preferences(raw,catalog.artists);
  if(!selection) return null;
  return catalog.shows.filter(show=>show.end>=day && Number.isFinite(show.lat) && Number.isFinite(show.lon) &&
    show.artistPaths.some(id=>selection.artistIds.has(id)) && distanceMiles(selection.coordinates,show)<=selection.radius).sort(dateSort);
}
function card(show) {
  const {title,date,when,venue,location,age}=show;
  return {id:show.stable || show.id,title,date,when,venue,location,age,url:origin+show.path};
}
export async function readPilotCatalog(env) {
  if (!env.DB) return initial;
  await ensureCatalogSchema(env);
  return latest(env.DB);
}
export async function routeCatalog(req,env) {
  const path=new URL(req.url).pathname;
  if(!['/api/shows','/api/artists'].includes(path)) return null;
  if((path==='/api/artists' && req.method!=='GET') || (path==='/api/shows' && req.method!=='POST')) return json({error:'Unsupported method.'},405);
  const catalog=await readPilotCatalog(env);
  if(path==='/api/artists') return json({artists:catalog.artists,day:catalog.day});
  if(!req.headers.get('Content-Type')?.includes('application/json')) return json({error:'Use the My Shows form.'},415);
  if(Number(req.headers.get('content-length'))>16000) return json({error:'Request too large.'},413);
  const stream=req.body?.getReader();
  if(!stream) return json({error:'Enter your artists and ZIP.'},400);
  const decoder=new TextDecoder(); let bytes=0, text='';
  for(;;) {
    const part=await stream.read(); if(part.done) break;
    bytes+=part.value.byteLength;
    if(bytes>16000){await stream.cancel(); return json({error:'Request too large.'},413);}
    text+=decoder.decode(part.value,{stream:true});
  }
  let prefs; try {prefs=JSON.parse(text+decoder.decode());} catch {return json({error:'Use the My Shows form.'},400);}
  const matches=matchShows(catalog,prefs);
  if(!matches) return json({error:'Choose 1–50 listed artists, a valid U.S. ZIP, and a distance.'},400);
  return json({shows:matches.map(card),day:catalog.day,releaseId:catalog.releaseId});
}

// Retain published provider aliases across removals and restorations. Never use name or city alone to merge bookings.
export function transition(current,next,durable,observed) {
  const previous=new Map(current.shows.map(show=>[show.stable,show]));
  const known=new Map(durable);
  for(const show of current.shows) for(const alias of show.aliases) if(!known.has(alias)) known.set(alias,show.stable);
  const shows=new Map();
  for(const show of next.shows) {
    const identities=[...new Set(show.aliases.map(alias=>known.get(alias)).filter(Boolean))];
    const stable=identities.find(id=>previous.has(id)) || identities[0] || show.id;
    const prior=identities.map(id=>previous.get(id)).filter(Boolean);
    const added=Object.fromEntries(show.artistPaths.map(id=>[id,Math.min(observed,...prior.map(p=>p.added[id]).filter(v=>v!==undefined))]));
    const enriched={...show,stable,added};
    const existing=shows.get(stable);
    if(existing) {
      for(const id of show.artistPaths) existing.added[id]=Math.min(existing.added[id] ?? observed,added[id]);
      existing.artistPaths=[...new Set([...existing.artistPaths,...show.artistPaths])];
      existing.aliases=[...new Set([...existing.aliases,...show.aliases])];
    } else shows.set(stable,enriched);
    for(const alias of show.aliases) known.set(alias,stable);
  }
  return {catalog:{...next,shows:[...shows.values()]},aliases:[...known].filter(([a,id])=>durable.get(a)!==id)};
}
function newer(old,candidate) {
  const pieces=id=>id.split('-').slice(-2).map(BigInt);
  const [or,oa]=pieces(old),[nr,na]=pieces(candidate);
  return nr>or || (nr===or && na>oa);
}
async function save(env,current,next,observed) {
  // Look up only aliases in the incoming catalog, even when years of historical aliases exist.
  const incoming=[...new Set([...current.shows,...next.shows].flatMap(s=>s.aliases))];
  const matched=await env.DB.prepare('SELECT alias,stable FROM push_catalog_aliases WHERE alias IN (SELECT value FROM json_each(?))').bind(JSON.stringify(incoming)).all();
  const result=transition(current,next,new Map(matched.results.map(r=>[r.alias,r.stable])),observed);
  const batch=[];
  for(let i=0;i<result.aliases.length;i+=100) batch.push(env.DB.prepare(`INSERT INTO push_catalog_aliases(alias,stable)
    SELECT value->>0,value->>1 FROM json_each(?) WHERE true ON CONFLICT(alias) DO UPDATE SET stable=excluded.stable`).bind(JSON.stringify(result.aliases.slice(i,i+100))));
  batch.push(env.DB.prepare(`INSERT INTO push_catalog(slot,release,body) VALUES(1,?,?) ON CONFLICT(slot)
    DO UPDATE SET release=excluded.release,body=excluded.body`).bind(next.releaseId,JSON.stringify(result.catalog)));
  await env.DB.batch(batch);
  return result.catalog;
}
export function forDevice(catalog,device,day) {
  let prefs; try { prefs=JSON.parse(device.preferences); } catch { return []; }
  // Removed artists are skipped without losing alerts for remaining followed performers.
  const roster=new Set(catalog.artists.map(a=>a.id));
  prefs.artistIds=(prefs.artistIds || []).filter(id=>roster.has(id));
  const shows=matchShows(catalog,prefs,day) || [];
  return shows.filter(s=>prefs.artistIds.some(id=>(s.added[id] ?? 0)>Math.max(device.created_at,device.updated_at ?? 0))).map(s=>({
    deviceId:device.id,preferencesUpdatedAt:device.updated_at,showId:s.stable,title:s.title,
    body:[s.when,s.venue,s.location].filter(Boolean).join(' · '),url:origin+s.path}));
}
// One small device batch per tick. Cursor rotates across every enrolled device even after independent sends or retries.
export async function refreshCatalog(env,notifyMatches,services={verifiedRelease,loadRelease},ensureDevices) {
  if(typeof ensureDevices==='function') await ensureDevices(env);
  await ensureCatalogSchema(env);
  const db=env.DB,owner=crypto.randomUUID(),start=now();
  const lease=await db.prepare(`INSERT INTO push_catalog_lease(slot,owner,expires) VALUES(1,?,?)
    ON CONFLICT(slot) DO UPDATE SET owner=excluded.owner,expires=excluded.expires WHERE expires<=? RETURNING cursor`).bind(owner,start+600,start).first();
  if(!lease) return {busy:true};
  try {
    const release=await services.verifiedRelease(); let catalog=await latest(db);
    if(release!==catalog.releaseId) {
      if(!newer(catalog.releaseId,release)) throw Error('Calendar release predates pilot');
      const next=await services.loadRelease(release);
      if(next.releaseId!==release || next.day!==pacificDay() || await services.verifiedRelease()!==release) throw Error('Newer live publication is pending');
      catalog=await save(env,catalog,next,now());
    }
    if(catalog.day!==pacificDay()) return {deferred:'calendar_date'};
    let devices=await db.prepare('SELECT id,preferences,created_at,updated_at FROM push_devices WHERE id>? ORDER BY id LIMIT 4').bind(lease.cursor).all();
    if(!devices.results.length && lease.cursor) devices=await db.prepare('SELECT id,preferences,created_at,updated_at FROM push_devices ORDER BY id LIMIT 4').all();
    const matches=devices.results.flatMap(d=>forDevice(catalog,d,catalog.day));
    if(matches.length) await notifyMatches(env,matches);
    const cursor=devices.results.length===4?devices.results.at(-1).id:'';
    await db.prepare('UPDATE push_catalog_lease SET cursor=? WHERE slot=1 AND owner=?').bind(cursor,owner).run();
    return {release,artists:catalog.artists.length,shows:catalog.shows.length,devices:devices.results.length,candidates:matches.length};
  } finally {await db.prepare('UPDATE push_catalog_lease SET expires=0 WHERE slot=1 AND owner=?').bind(owner).run();}
}
