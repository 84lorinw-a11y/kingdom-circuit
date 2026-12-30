import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {catalogSchema, matchShows, transition, forDevice, routeCatalog, refreshCatalog} from '../catalog.mjs';
import {normalizeCatalog, lookupZip, pacificDay} from '../catalog-source.mjs';
import seed from '../catalog-seed.json' with {type:'json'};

const artist='/artists/test/',another='/artists/another/',preferences={artistIds:[artist,another],zip:'90012',radius:25};
const day=pacificDay(), date='2099-01-20';
const show={id:'a',stable:'a',title:'Test',location:'Los Angeles, CA',path:'/event/a/',date,end:date,aliases:['a','/event/a/'],artistPaths:[artist],...lookupZip('90012')};
const base={shows:[],artists:[{id:artist,name:'Test'},{id:another,name:'Another'}],day};
const device={id:'one',preferences:JSON.stringify(preferences),created_at:5,updated_at:5};
test('match all followed artists by distance, deduplicate shared performers and skip past dates',()=>{
  const rows=[{...show,artistPaths:[artist,another]}, {...show,id:'b',...lookupZip('10001')},{...show,id:'old',end:'2000-01-01'}];
  assert.deepEqual(matchShows({...base,shows:rows},preferences,day).map(x=>x.id),['a']);
  assert.equal(matchShows(base,{...preferences,zip:'00000'},day),null);
  assert.equal(matchShows(base,{...preferences,artistIds:['unknown']},day),null);
});
test('normalizer rejects unpublished metadata and suppresses private overlay',()=>{
  const source={id:'aa',canonicalPath:show.path,status:'scheduled',country:'US',postalCode:'90012'};
  const cards={shows:[{path:show.path,date,name:'Test'}],artists:{[artist]:[show.path]},asOf:day};
  const model=normalizeCatalog({releaseId:'a',asOf:day},cards,[source],[{...source,admissionRestriction:'Invitation-only'}],[{name:'Test'}]);
  assert.equal(model.shows[0].public,false);assert.throws(()=>normalizeCatalog({asOf:day},cards,[],[],[{name:'Test'}]),/metadata/);
  assert.ok(seed.shows.every(s=>s.public===undefined && s.artistPaths.length && Number.isFinite(s.lat)));
});
test('track first eligibility and new verified billed artists without duplicate booking alerts',()=>{
  const first=transition(base,{...base,shows:[show]},new Map(),10);
  assert.deepEqual(forDevice(first.catalog,device,day).map(x=>x.showId),['a']);
  const newId={...show,id:'other',path:'/event/other/',aliases:['other','/event/other/','a'],artistPaths:[artist,another]};
  const second=transition(first.catalog,{...base,shows:[newId]},new Map(first.aliases),20);
  assert.equal(second.catalog.shows[0].stable,'a');assert.equal(second.catalog.shows[0].added[artist],10);
  assert.equal(second.catalog.shows[0].added[another],20);
  assert.deepEqual(forDevice(second.catalog,{...device,created_at:11,updated_at:11,preferences:JSON.stringify({...preferences,artistIds:[artist]})},day),[]);
  assert.equal(forDevice(second.catalog,{...device,created_at:11,updated_at:11},day)[0].showId,'a');
});
test('shifts across skipped releases, temporary removal, or a provider ID change retain stable delivery key',()=>{
  const first=transition(base,{...base,shows:[show]},new Map(),10);
  const known=new Map(first.aliases), empty=transition(first.catalog,base,known,20).catalog;
  const again=transition(empty,{...base,shows:[{...show,id:'new',aliases:['new','a']}]},known,30);
  assert.equal(again.catalog.shows[0].stable,'a');assert.equal(again.catalog.shows[0].added[artist],30);
});
test('seed grants an immediate usable feed without waiting for cron',async()=>{
  const res=await routeCatalog(new Request('https://kingdom.test/api/artists'),{});
  assert.equal((await res.json()).artists.length,seed.artists.length);
  const query=new Request('https://kingdom.test/api/shows',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({artistIds:[seed.artists[0].id],zip:'02108',radius:50})});
  assert.equal((await routeCatalog(query,{})).status,200);
});
function makeDB(){
  const db=new DatabaseSync(':memory:');
  function prepare(sql,args=[]){return {bind(...values){return prepare(sql,values)},run(){return db.prepare(sql).run(...args)},
    first(){return db.prepare(sql).get(...args)},all(){return {results:db.prepare(sql).all(...args)}}}}
  return {prepare,batch(rows){db.exec('BEGIN');try{const results=rows.map(r=>r.run());db.exec('COMMIT');return Promise.resolve(results)}catch(e){db.exec('ROLLBACK');throw e}}};
}
test('verified new release survives a later bad refresh, persists row identity and ignores prior catalog baseline',async()=>{
  const env={DB:makeDB()},db=env.DB;
  for(const sql of catalogSchema) db.prepare(sql).run();
  db.prepare('CREATE TABLE push_devices(id TEXT,preferences TEXT,created_at INTEGER,updated_at INTEGER)').run();
  db.prepare('INSERT INTO push_devices VALUES(?,?,?,?)').bind(device.id,device.preferences,device.created_at,device.updated_at).run();
  const release='f'.repeat(40)+'-9999999999999999-1', snapshot={...base,releaseId:release,shows:[show]};
  const current={verifiedRelease:async()=>release,loadRelease:async()=>snapshot};
  const log=[];await refreshCatalog(env,async(_,matches)=>log.push(...matches),current);
  assert.deepEqual(log.map(x=>x.showId),['a']);
  assert.equal(db.prepare('SELECT release FROM push_catalog').first().release,release);
  assert.equal(db.prepare('SELECT stable FROM push_catalog_aliases WHERE alias=?').bind('/event/a/').first().stable,'a');
  await assert.rejects(()=>refreshCatalog(env,async()=>{throw Error('unexpected')},{verifiedRelease:async()=>seed.releaseId,loadRelease:async()=>seed}),/predates/);
  assert.equal(db.prepare('SELECT release FROM push_catalog').first().release,release);
});
