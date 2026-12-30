import { loadRelease, lookupZip } from './catalog.mjs';

const DAY = 86400;
const MAX_ARTISTS = 50;
const encoder = new TextEncoder();
const clock = () => Math.floor(Date.now() / 1000);
const statement = (env, sql, ...args) => env.DB.prepare(sql).bind(...args);
const row = (env, sql, ...args) => statement(env, sql, ...args).first();
const run = (env, sql, ...args) => statement(env, sql, ...args).run();
const list = async (env, sql, ...args) => (await statement(env, sql, ...args).all()).results;
const chunks = (values, n) => Array.from({length: Math.ceil(values.length / n)}, (_, i) => values.slice(i * n, (i + 1) * n));
const json = (body, status = 200) => Response.json(body, {status, headers: {'cache-control': 'no-store','referrer-policy':'no-referrer','x-content-type-options':'nosniff'}});
class Problem extends Error { constructor(status, message) { super(message); this.status = status; } }
function requireValue(ok, status, message) { if (!ok) throw new Problem(status, message); }
function publicOrigin(env) { return new URL(env.APP_ORIGIN).origin; }
function sameSecret(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !a || a.length !== b.length) return false;
  let diff = 0; for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
async function signature(secret, value) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), {name:'HMAC',hash:'SHA-256'}, false, ['sign']);
  const buffer = new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(value)));
  return Array.from(buffer, b => b.toString(16).padStart(2,'0')).join('');
}
async function makeToken(env, id, scope, until) {
  const payload = [id, scope, until].join('.');
  return payload + '.' + await signature(env.TOKEN_SECRET, 'token:' + payload);
}
async function tokenFan(env, token, scope) {
  requireValue(typeof env.TOKEN_SECRET==='string' && env.TOKEN_SECRET.length>0,503,'Account links are temporarily unavailable.');
  const invalid = () => new Problem(400, 'This link is invalid or has expired.');
  if (typeof token !== 'string' || token.length > 256) throw invalid();
  const [id, action, until, sig, extra] = token.split('.');
  if (extra !== undefined || action !== scope || !/^[a-f0-9-]{36}$/.test(id) ||
      !/^\d{1,12}$/.test(until) || (until !== '0' && Number(until) <= clock()) ||
      !sameSecret(sig, await signature(env.TOKEN_SECRET, 'token:' + [id, action, until].join('.')))) throw invalid();
  return row(env, 'SELECT * FROM fans WHERE id=?', id);
}
async function readBody(req, limit = 16000) {
  if (Number(req.headers.get('content-length')) > limit) throw new Problem(413,'Request too large.');
  const reader = req.body?.getReader();
  if (!reader) throw new Problem(400,'Please submit the form again.');
  const pieces = []; let size = 0;
  while (true) {
    const {value, done} = await reader.read(); if (done) break;
    size += value.length;
    if (size > limit) { await reader.cancel(); throw new Problem(413,'Request too large.'); }
    pieces.push(value);
  }
  const all = new Uint8Array(size); let offset = 0;
  for (const part of pieces) {all.set(part,offset);offset += part.length;}
  return new TextDecoder().decode(all);
}
async function input(req, limit) {
  requireValue(req.headers.get('content-type')?.includes('application/json'),415,'Use a JSON form submission.');
  const text = await readBody(req,limit); let value;
  try { value = JSON.parse(text); } catch {throw new Problem(400,'Invalid form submission.');}
  requireValue(value && typeof value === 'object' && !Array.isArray(value),400,'Invalid form submission.');
  return value;
}
export function coordinates(lat, lon) {
  if (typeof lat !== 'number' || typeof lon !== 'number' || !Number.isFinite(lat) ||
      !Number.isFinite(lon) || Math.abs(lat)>90 || Math.abs(lon)>180) return [null,null,null];
  const radians = Math.PI/180;
  return [Math.cos(lat*radians)*Math.cos(lon*radians),Math.cos(lat*radians)*Math.sin(lon*radians),Math.sin(lat*radians)];
}
async function prefs(env, data) {
  const cfg = await row(env,'SELECT artists FROM config WHERE slot=1');
  requireValue(cfg,503,'Show alerts are being set up. Please try again later.');
  const roster = new Set(JSON.parse(cfg.artists).map(a=>a.id));
  const artists = Array.isArray(data.artistIds) ? [...new Set(data.artistIds)] : [];
  requireValue(artists.length && artists.length<=MAX_ARTISTS && artists.every(a=>roster.has(a)),400,'Choose between 1 and 50 listed artists.');
  requireValue(typeof data.zip==='string' && /^\d{5}$/.test(data.zip),400,'Enter a five digit US ZIP code.');
  requireValue([25,50,100,150].includes(data.radius),400,'Choose one of the available distances.');
  const location = await lookupZip(data.zip,env);
  requireValue(location,400,'Please check that ZIP code and try again.');
  const vector = coordinates(location.lat,location.lon);
  requireValue(vector[0] !== null,503,'ZIP code lookup is temporarily unavailable.');
  return [JSON.stringify(artists),data.zip,data.radius,...vector,Math.cos(data.radius / 3958.7613)];
}
function sanitizeDate(date) {return typeof date==='string' && /^\d{4}-\d{2}-\d{2}$/.test(date);}
function normalizedArtist(item) {
  if (typeof item==='string') return {id:item, name:item.replace(/^\/artists\//,'').replace(/\/$/,'').replaceAll('-',' ')};
  return {id:item.id,name:item.name};
}
const UPSERT_SHOWS = `INSERT INTO shows(id,payload,release,discovered,first_release,visible,x,y,z)
 SELECT value->>'$.id', value->>'$.payload', ?, ?, ?, value->>'$.visible',value->>'$.x',value->>'$.y',value->>'$.z'
 FROM json_each(?) WHERE true
 ON CONFLICT(id) DO UPDATE SET payload=excluded.payload, release=excluded.release, visible=excluded.visible,
 x=excluded.x, y=excluded.y, z=excluded.z`;
const MATCH = `s.visible=1 AND s.x*f.x+s.y*f.y+s.z*f.z >= f.threshold
 AND EXISTS (SELECT 1 FROM json_each(f.artists) a JOIN json_each(s.payload,'$.artistPaths') b ON a.value=b.value)`;
export async function sync(env, expected, fetchRelease = loadRelease, expectedPrevious) {
  requireValue(typeof expected === 'string' && /^[\w.-]{1,128}$/.test(expected),400,'A verified release identifier is required.');
  const previous = await row(env,'SELECT release,day FROM config WHERE slot=1');
  if (previous?.release===expected) return {releaseId:expected,alreadySynced:true};
  requireValue(expectedPrevious===undefined || expectedPrevious===(previous?.release || ''),409,'There is a newer alert sync. Verify the publication again.');
  const next = await fetchRelease(env);
  requireValue(next.releaseId===expected && sanitizeDate(next.day) && (!previous || next.day>=previous.day),409,'The live release changed. Retry with the verified release.');
  requireValue(next.artists?.length && next.shows?.length,503,'Incomplete calendar data.');
  const artists=next.artists.map(normalizedArtist);
  requireValue(artists.every(a=>a.id && a.name),503,'Incomplete artist roster.');
  const aliasMap=new Map((await list(env,'SELECT alias,id FROM aliases')).map(r=>[r.alias,r.id]));
  const previouslyIneligible = new Set((await list(env,
    'SELECT id FROM shows WHERE visible=0 OR x IS NULL')).map(show => show.id));
  const newlyEligible = new Set();
  const records=new Map(), entries=[], merges=new Map();
  for(const s of next.shows) {
    requireValue(s.id && typeof s.path==='string' && s.path.startsWith('/event/') && Array.isArray(s.artistPaths),503,'Invalid concert data.');
    const identifiers=[...new Set([s.id,s.path,...(s.aliases || [])].filter(Boolean))];
    const known=[...new Set(identifiers.map(k=>aliasMap.get(k)).filter(Boolean))];
    const id=known[0] || s.id;
    for (const other of known.slice(1)) {
      merges.set(other,id);
      records.delete(other);
      for (const [alias, owner] of aliasMap) if (owner===other) aliasMap.set(alias,id);
    }
    const [x,y,z]=coordinates(s.lat,s.lon);
    const show={id,payload:JSON.stringify(s),visible:s.public===true?1:0,x,y,z};
    if (show.visible && x !== null && known.length && known.every(oldId => previouslyIneligible.has(oldId))) {
      newlyEligible.add(id);
    }
    if (!records.has(id) || (!records.get(id).visible && show.visible)) records.set(id,show);
    for(const alias of identifiers) if(!aliasMap.has(alias)){aliasMap.set(alias,id);entries.push({alias,id});}
  }
  const now=clock();
  const statements=[statement(env,'INSERT INTO sync_guard(previous) VALUES(?)',previous?.release || ''),statement(env,'DELETE FROM sync_guard')];
  for(const batch of chunks([...records.values()],25)) statements.push(statement(env,UPSERT_SHOWS,expected,now,expected,JSON.stringify(batch)));
  for (const [oldId,newId] of merges) {
    // Preserve every delivery, including uncertain attempts, when two known shows become aliases.
    statements.push(statement(env,`INSERT INTO pending(fan,show,digest)
      SELECT fan,?,digest FROM pending WHERE show=?
      ON CONFLICT(fan,show) DO UPDATE SET digest=COALESCE(pending.digest,excluded.digest)`,newId,oldId),
      statement(env,'DELETE FROM pending WHERE show=?',oldId),
      statement(env,'UPDATE aliases SET id=? WHERE id=?',newId,oldId));
  }
  for (const entry of entries) entry.id=aliasMap.get(entry.alias);
  for(const batch of chunks(entries,100)) statements.push(statement(env,`INSERT OR IGNORE INTO aliases(alias,id)
    SELECT value->>'$.alias',value->>'$.id' FROM json_each(?)`,JSON.stringify(batch)));
  statements.push(statement(env,`INSERT INTO config(slot,release,day,artists,synced) VALUES(1,?,?,?,?)
    ON CONFLICT(slot) DO UPDATE SET release=excluded.release,day=excluded.day,artists=excluded.artists,synced=excluded.synced`,
    expected,next.day,JSON.stringify(artists),now));
  if(previous) statements.push(statement(env,`INSERT OR IGNORE INTO pending(fan,show)
    SELECT f.id,s.id FROM shows s JOIN fans f ON f.confirmed<=?
    WHERE s.release=? AND (s.first_release=? OR s.id IN (SELECT value FROM json_each(?)))
    AND ${MATCH}`,now,expected,expected,JSON.stringify([...newlyEligible])));
  await env.DB.batch(statements);
  return {releaseId:expected,baseline:!previous,shows:records.size,artists:artists.length};
}

const digestDay = () => new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const secureLink = (env,scope,token) => publicOrigin(env) + '/#' + scope + '=' + encodeURIComponent(token);
function httpsLink(value) {
  try { const url=new URL(value); return url.protocol==='https:' && !url.username && !url.password ? url.href : null; }
  catch { return null; }
}
async function capacity(env, kind) {
  const id=crypto.randomUUID(), now=clock();
  const cap=Math.max(0,Math.min(300,Number(env.DAILY_CAP ?? 300)));
  const confirmCap=Math.max(0,Math.min(cap,Number(env.CONFIRM_DAILY_CAP ?? 50)));
  const result=await run(env,`INSERT INTO credits(id,at,kind) SELECT ?,?,?
    WHERE (SELECT COUNT(*) FROM credits WHERE at>?) < ?
    AND (?='digest' OR (SELECT COUNT(*) FROM credits WHERE at>? AND kind<>'digest') < ?)`,
    id,now,kind,now-DAY,cap,kind,now-DAY,confirmCap);
  return result.meta.changes===1;
}
async function apiSend(env, to, mail, extraHeaders={}) {
  let response;
  try {
    response=await fetch('https://api.brevo.com/v3/smtp/email',{method:'POST',
      headers:{'api-key':env.BREVO_API_KEY,'content-type':'application/json'},
      body:JSON.stringify({sender:{name:'Kingdom Circuit',email:env.SENDER_EMAIL},to:[{email:to}],
        replyTo:{email:env.REPLY_TO_EMAIL || env.SENDER_EMAIL},subject:mail.subject,textContent:mail.body+'\n\nKingdom Circuit\n'+env.MAILING_ADDRESS.trim(),headers:extraHeaders}),
      signal:AbortSignal.timeout(12000)});
  } catch {return {state:'uncertain'};}
  if(response.status===201) {
    const data=await response.json().catch(()=>({}));return {state:'sent',providerId:data.messageId || null};
  }
  if(response.status===429) return {state:'retry'};
  // Server errors could occur after acceptance. Retrying them could duplicate mail.
  if(response.status>=500) return {state:'uncertain'};
  return {state:'rejected'};
}
async function finishMail(env, id, result) {
  await run(env,'UPDATE mail SET state=?,provider_id=? WHERE id=?',result.state,result.providerId || null,id);
}
async function sendAccess(env, fan) {
  const now=clock(), kind=fan.confirmed?'manage':'confirm', id=crypto.randomUUID();
  // This conditional insert also prevents concurrent signup requests sending duplicate email.
  const claim=await run(env,`INSERT INTO mail(id,fan,kind,day,state,attempted)
    SELECT ?,?,?,?,'sending',? WHERE NOT EXISTS(
      SELECT 1 FROM mail WHERE fan=? AND kind IN ('confirm','manage') AND state IN ('sending','uncertain','sent') AND attempted>?)`,
    id,fan.id,kind,digestDay(),now,fan.id,now-DAY);
  if(!claim.meta.changes) return;
  if(!await row(env,'SELECT 1 FROM fans WHERE id=?',fan.id)) return;
  if(!await capacity(env,'access')) {
    await run(env,'DELETE FROM mail WHERE id=?',id);
    throw new Problem(503,'Signup email capacity has been reached. Please try again tomorrow.');
  }
  const token=await makeToken(env,fan.id,kind,now+(kind==='confirm'?2:180)*DAY);
  const mail=kind==='confirm'
    ? {subject:'Confirm your Kingdom Circuit show alerts',body:'You asked for email alerts for Christian hip hop concerts near you. Confirm your email and preferences here:\n\n'+secureLink(env,kind,token)+'\n\nIf you did not request this, you can ignore this email.'}
    : {subject:'Manage your Kingdom Circuit show alerts',body:'Use this private link to view or update your artist and location preferences:\n\n'+secureLink(env,kind,token)};
  const result=await apiSend(env,fan.email,mail);
  await finishMail(env,id,result);
  if(result.state==='retry' || result.state==='rejected') {
    await run(env,'DELETE FROM mail WHERE id=?',id);
    throw new Problem(503,'Email is temporarily unavailable. Please try again later.');
  }
}
async function subscribe(req,env,data) {
  requireValue(data.consent===true,400,'Please agree to receive concert alerts by email.');
  requireValue(typeof data.email==='string' && data.email.length<=254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email),400,'Enter a valid email address.');
  const now=clock(), hour=Math.floor(now/3600);
  const bucket=await signature(env.TOKEN_SECRET,'signup:'+hour+':'+(req.headers.get('cf-connecting-ip') || 'local'));
  const rate=await row(env,`INSERT INTO rate_limits(bucket,hits,expires) VALUES(?,1,?)
    ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 RETURNING hits`,bucket,now+2*3600);
  requireValue(rate.hits<=8,429,'Too many signup requests. Please try again later.');
  const email=data.email.trim().toLowerCase(), hash=await signature(env.TOKEN_SECRET,'blocked:'+email);
  if(await row(env,'SELECT 1 FROM blocked WHERE address_hash=?',hash)) return;
  const values=await prefs(env,data);
  await run(env,`INSERT OR IGNORE INTO fans(id,email,artists,zip,radius,x,y,z,threshold,created,consent_version)
    SELECT ?,?,?,?,?,?,?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM blocked WHERE address_hash=?)`,crypto.randomUUID(),email,...values,now,'show-alerts-v1',hash);
  const fan=await row(env,'SELECT * FROM fans WHERE email=?',email);
  if(fan) await sendAccess(env,fan);
}
async function account(env,path,data) {
  const scope={confirm:'confirm',manage:'manage',preferences:'manage',unsubscribe:'unsubscribe'}[path];
  const fan=await tokenFan(env,data.token,scope);
  if(path==='unsubscribe') {
    if(fan) await run(env,'DELETE FROM fans WHERE id=?',fan.id);
    return {ok:true};
  }
  requireValue(fan,400,'This link has expired.');
  if(path==='confirm') {
    await run(env,'UPDATE fans SET confirmed=COALESCE(confirmed,?) WHERE id=?',clock(),fan.id);
    return {ok:true,manageToken:await makeToken(env,fan.id,'manage',clock()+180*DAY)};
  }
  requireValue(fan.confirmed,400,'Please confirm your email first.');
  if(path==='manage') return {ok:true,artistIds:JSON.parse(fan.artists),zip:fan.zip,radius:fan.radius,
    unsubscribeToken:await makeToken(env,fan.id,'unsubscribe',0)};
  const values=await prefs(env,data);
  await run(env,'UPDATE fans SET artists=?,zip=?,radius=?,x=?,y=?,z=?,threshold=? WHERE id=?',...values,fan.id);
  return {ok:true};
}
const AVAILABLE=`p.digest IS NULL AND f.confirmed IS NOT NULL AND s.release=(SELECT release FROM config WHERE slot=1)
 AND COALESCE(NULLIF(s.payload->>'$.end',''),s.payload->>'$.date')>=? AND ${MATCH}`;
async function sendDigest(env,fan,day) {
  const id=fan.id+':'+day, claimToken=crypto.randomUUID();
  const claimed=await env.DB.batch([
    statement(env,`INSERT INTO mail(id,fan,kind,day,state,attempted,claim) VALUES(?,?,'digest',?,'preparing',?,?)
      ON CONFLICT(id) DO UPDATE SET state='preparing',attempted=excluded.attempted,claim=excluded.claim
      WHERE mail.state='retry' AND mail.attempted<excluded.attempted-900`,id,fan.id,day,clock(),claimToken),
    statement(env,`UPDATE pending SET digest=? WHERE fan=? AND digest IS NULL AND show IN (
      SELECT s.id FROM pending p JOIN shows s ON p.show=s.id JOIN fans f ON f.id=p.fan
      WHERE f.id=? AND ${AVAILABLE}) AND EXISTS(SELECT 1 FROM mail WHERE id=? AND state='preparing' AND claim=?)`,
      id,fan.id,fan.id,day,id,claimToken)
  ]);
  if(!claimed[0].meta.changes) return 'skipped';
  const entries=await list(env,`SELECT s.payload FROM pending p JOIN shows s ON p.show=s.id JOIN fans f ON f.id=p.fan
    WHERE p.digest=? AND s.release=(SELECT release FROM config WHERE slot=1)
    AND COALESCE(NULLIF(s.payload->>'$.end',''),s.payload->>'$.date')>=? AND ${MATCH}
    ORDER BY s.payload->>'$.date',s.id`,id,day);
  if(!entries.length) {
    await finishMail(env,id,{state:'empty'});return 'skipped';
  }
  if(!await capacity(env,'digest')) {
    await env.DB.batch([statement(env,'UPDATE pending SET digest=NULL WHERE digest=?',id),statement(env,'DELETE FROM mail WHERE id=?',id)]);
    return 'quota';
  }
  const text=entries.map(({payload})=>{
    const s=JSON.parse(payload),official=httpsLink(s.officialUrl);
    return [s.title,s.when || s.date,[s.venue,s.location].filter(Boolean).join(', '),s.age && 'Admission: '+s.age,
      'https://kingdomcircuit.com'+s.path,official && 'Official details: '+official].filter(Boolean).join('\n');
  }).join('\n\n');
  const unsub=await makeToken(env,fan.id,'unsubscribe',0),manage=await makeToken(env,fan.id,'manage',clock()+180*DAY);
  const mail={subject:'New Kingdom Circuit shows near you',body:text+'\n\nManage your artists and location: '+secureLink(env,'manage',manage)+
    '\nUnsubscribe: '+secureLink(env,'unsubscribe',unsub)};
  const sending=await run(env,`UPDATE mail SET state='sending' WHERE id=? AND state='preparing'
    AND EXISTS(SELECT 1 FROM fans WHERE id=? AND confirmed IS NOT NULL)`,id,fan.id);
  if(!sending.meta.changes) return 'skipped';
  const result=await apiSend(env,fan.email,mail,{'List-Unsubscribe':'<'+publicOrigin(env)+'/api/one-click/'+unsub+'>','List-Unsubscribe-Post':'List-Unsubscribe=One-Click'});
  if(result.state==='retry') {
    // Release matches for a later day when the provider's quota refreshes.
    await env.DB.batch([statement(env,'UPDATE pending SET digest=NULL WHERE digest=?',id),
      statement(env,"UPDATE mail SET state='retry' WHERE id=?",id)]);
  } else {
    await finishMail(env,id,result);
  }
  return result.state;
}
export async function drain(env) {
  const now=clock(),day=digestDay();
  const config=await row(env,'SELECT day FROM config WHERE slot=1');
  if(config?.day!==day) return {deferred:'waiting_for_current_release'};
  await env.DB.batch([
    statement(env,"DELETE FROM fans WHERE confirmed IS NULL AND created<?",now-7*DAY),
    statement(env,'DELETE FROM rate_limits WHERE expires<?',now),
    statement(env,'DELETE FROM credits WHERE at<?',now-DAY),
    // A crash after the provider accepted mail has an unknown outcome. Quarantine only that
    // individual delivery. A fan can still receive a digest for other shows the following day.
    statement(env,"UPDATE mail SET state='uncertain' WHERE state='sending' AND attempted<?",now-3600),
    // Preparing means no external call has started. Only that state is safe to release automatically.
    statement(env,"UPDATE pending SET digest=NULL WHERE digest IN (SELECT id FROM mail WHERE state='preparing' AND attempted<?)",now-3600),
    statement(env,"DELETE FROM mail WHERE state='preparing' AND attempted<?",now-3600)
  ]);
  const fans=await list(env,`SELECT DISTINCT f.id,f.email FROM pending p JOIN fans f ON f.id=p.fan JOIN shows s ON s.id=p.show
    WHERE ${AVAILABLE} AND NOT EXISTS(SELECT 1 FROM mail m WHERE m.fan=f.id AND m.kind='digest' AND m.day=?
    AND (m.state<>'retry' OR m.attempted>=?)) ORDER BY f.id LIMIT 4`,day,day,now-900);
  const outcomes={};
  for(const fan of fans) {
    const outcome=await sendDigest(env,fan,day);
    outcomes[outcome]=(outcomes[outcome] || 0)+1;
    if(outcome==='quota' || outcome==='retry') break;
  }
  return {outcomes};
}
async function webhook(req,env) {
  requireValue(sameSecret(req.headers.get('authorization'),env.BREVO_WEBHOOK_SECRET && 'Bearer '+env.BREVO_WEBHOOK_SECRET),403,'Forbidden.');
  const e=await input(req);
  if(['hard_bounce','hardBounce','spam','unsubscribed','invalid_email','blocked'].includes(e.event) && typeof e.email==='string') {
    const email=e.email.trim().toLowerCase(),hash=await signature(env.TOKEN_SECRET,'blocked:'+email);
    await env.DB.batch([statement(env,'INSERT OR IGNORE INTO blocked VALUES(?)',hash),statement(env,'DELETE FROM fans WHERE email=?',email)]);
  }
  return json({ok:true});
}
function ready(env) { return env.ENABLED==='1' && env.DB && env.APP_ORIGIN && env.SENDER_EMAIL && env.TOKEN_SECRET && env.BREVO_API_KEY && env.MAILING_ADDRESS?.trim(); }
async function route(req, env) {
  const url=new URL(req.url),path=url.pathname;
  if(!path.startsWith('/api/')) return env.ASSETS.fetch(req);
  if(path==='/api/alerts/health' && req.method==='GET') return json({enabled:Boolean(ready(env))});
  if(path==='/api/artists' && req.method==='GET') {
    if(!env.DB) return json({ok:false,error:'Show alerts are being set up.'},503);
    const cfg=await row(env,'SELECT artists FROM config WHERE slot=1');
    return cfg ? json({artists:JSON.parse(cfg.artists)}) : json({ok:false,error:'Show alerts are being set up.'},503);
  }
  requireValue(req.method==='POST',405,'POST required.');
  if(path==='/api/alerts/sync' || path==='/api/alerts/drain' || path==='/api/alerts/status') {
    requireValue(sameSecret(req.headers.get('authorization'),env.ALERTS_SYNC_SECRET && 'Bearer '+env.ALERTS_SYNC_SECRET),403,'Forbidden.');
    if(path.endsWith('/status')) {
      const config=await row(env,'SELECT release,day,synced FROM config WHERE slot=1');
      const messages=await list(env,`SELECT kind,state,COUNT(*) AS count FROM mail
        WHERE attempted>? GROUP BY kind,state`,clock()-7*DAY);
      return json({ok:true,active:Boolean(ready(env)),releaseId:config?.release || '',config,messages});
    }
    if(path.endsWith('/sync')) {
      const body=await input(req,2*1024*1024);
      const fetchData=body.snapshot ? async()=>body.snapshot : loadRelease;
      return json({ok:true,...await sync(env,body.releaseId,fetchData,body.previousRelease)});
    }
    requireValue(ready(env),503,'Delivery has not been activated.');
    return json({ok:true,...await drain(env)});
  }
  if(path==='/api/alerts/provider-events') return webhook(req,env);
  if(path.startsWith('/api/one-click/')) {
    requireValue((await readBody(req,256)).includes('List-Unsubscribe=One-Click'),400,'Invalid unsubscribe request.');
    return json(await account(env,'unsubscribe',{token:path.slice('/api/one-click/'.length)}));
  }
  const origin=req.headers.get('origin');
  requireValue(!origin || origin===publicOrigin(env),403,'Please use the Kingdom Circuit form.');
  const data=await input(req);
  if(path==='/api/subscribe') {
    requireValue(ready(env),503,'Show alerts are being set up. Please try again later.');
    await subscribe(req,env,data);return json({ok:true},202);
  }
  const action=path.substring('/api/'.length);
  if(['manage','confirm','preferences','unsubscribe'].includes(action)) return json(await account(env,action,data));
  return json({ok:false,error:'Page not found.'},404);
}
export default {
  async fetch(req,env) {
    try {return await route(req,env);}
    catch(error) {
      if(error instanceof Problem) return json({ok:false,error:error.message},error.status);
      console.error('fan-alerts: unexpected error',error.name);
      return json({ok:false,error:'Temporarily unavailable. Please try again later.'},503);
    }
  },
  async scheduled(event,env,ctx) { if(ready(env)) ctx.waitUntil(drain(env)); }
};
