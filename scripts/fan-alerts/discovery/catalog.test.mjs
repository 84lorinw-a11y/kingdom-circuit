import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lookupZip, normalizeCatalog } from '../catalog.mjs';

const day = '2026-12-12', date='2027-01-28', release={releaseId:'test',asOf:day};
const a='/event/one/', b='/event/another/', artist='/artists/christian-rap/', opener='/artists/second/';
const performers = [{name:'Christian Rap'},{name:'Second'}];
const source = {id:'bandsintown:1041214009',canonicalPath:a,status:'scheduled',startDate:date,city:'Austell',venue:'Main Hall',country:'US',postalCode:'30106'};
function run(rows, extraRows=[],paths=[a,b]) {
  const artistMap = {[artist]:paths,[opener]:[a]};
  const catalog = {asOf:day,shows:paths.map(path => ({path,date,name:'Concert',venue:'Main Hall'})),artists:artistMap};
  return normalizeCatalog(release,catalog,rows,extraRows,performers);
}
test('recognized ZIP including leading zero, unknown or ZIP+4 subscriber input',()=>{
  assert.ok(lookupZip('02108').lat > 42 && lookupZip('02108').lat < 43);
  assert.equal(lookupZip('00000'),null); assert.equal(lookupZip('90012-0001'),null);
});
test('shared event booking ID joins provider entry with canonical row, keeps all performers',()=>{
  const reach = {...source,id:'official:x',canonicalPath:b, ticketUrl:'https://www.bandsintown.com/e/1041214009?app_id=x'};
  const r=run([source,reach]); assert.equal(r.shows.length,1);
  assert.deepEqual(new Set(r.shows[0].artistPaths),new Set([artist,opener]));
  assert.equal(r.shows[0].public,true); assert.equal(typeof r.shows[0].lat,'number');
});
test('private overlay, even when public row exists, prevents alerts',()=>{
  for(const patch of [{private:true},{status:'private'},{admissionRestriction:'Invitation-only'},{publicNotice:'Not open to the public'}]) {
    const {shows}=run([source],[{...source,...patch}],[a]);assert.equal(shows[0].public,false);
  }
});
test('different sets at the same venue stay distinct even with identical tour landing pages',()=>{
  const rows=[{...source,officialUrl:'https://example.org/tour'},
    {...source,id:'manual:other',canonicalPath:b,officialUrl:'https://example.org/tour'}];
  assert.equal(run(rows).shows.length,2);
});
test('foreign postal codes and unknown venue locations never masquerade as US ZIPs',()=>{
  const x=run([{...source,country:'CA',postalCode:'90012'}],[],[a]);assert.equal(x.shows[0].lat,null);
  const y=run([{...source,locationUnconfirmed:true}],[],[a]);assert.equal(y.shows[0].public,false);
});
test('missing access or stale catalog fails closed instead of dropping accepted records silently',()=>{
  assert.throws(()=>run([source]),/no verifiable access/);
  assert.throws(()=>normalizeCatalog(release,{asOf:'2026-12-11',shows:[source],artists:{[artist]:[a]}},[],[],[]),/stale/);
});
