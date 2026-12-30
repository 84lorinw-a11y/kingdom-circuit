import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {createECDH, createDecipheriv, hkdfSync, createPublicKey, verify} from 'node:crypto';
import {ensurePushSchema, routePush, notifyMatches, allowedEndpoint, cleanPushState} from './server.mjs';
import {newSigningKey, publicBytes, toBase64} from './web-push.mjs';

function database() {
  const sqlite=new DatabaseSync(':memory:');
  sqlite.exec('PRAGMA foreign_keys=ON');
  const stmt=(q,args=[])=>({
    bind(...values){return stmt(q,values);},
    async run(){return {meta:{changes:sqlite.prepare(q).run(...args).changes}};},
    async first(){return sqlite.prepare(q).get(...args) ?? null;}
  });
  return {sqlite,DB:{prepare:stmt,async batch(all){sqlite.exec('BEGIN');try {
    const results=await Promise.all(all.map(q=>q.run())); sqlite.exec('COMMIT'); return results;
  } catch(err){sqlite.exec('ROLLBACK');throw err;}}}};
}
const token=()=>toBase64(crypto.getRandomValues(new Uint8Array(32)));
const samplePrefs={artistIds:['/artists/hulvey/'],zip:'90001',radius:50};
function subscription() {
  const key=createECDH('prime256v1');key.generateKeys();
  const auth=crypto.getRandomValues(new Uint8Array(16));
  return {key,auth,sub:{endpoint:'https://web.push.apple.com/'+token(),keys:{p256dh:key.getPublicKey().toString('base64url'),auth:toBase64(auth)}}};
}
function decrypt(request,receiver) {
  const packed=Buffer.from(request.body);
  const serverKey=packed.subarray(21,86), shared=receiver.key.computeSecret(serverKey);
  const info=Buffer.concat([Buffer.from('WebPush: info\0'),receiver.key.getPublicKey(),serverKey]);
  const ikm=hkdfSync('sha256',shared,receiver.auth,info,32);
  const salt=packed.subarray(0,16), length=packed.readUInt32BE(16);
  assert.equal(length,4096);assert.equal(packed[20],65);
  const cek=hkdfSync('sha256',ikm,salt,Buffer.from('Content-Encoding: aes128gcm\0'),16);
  const nonce=hkdfSync('sha256',ikm,salt,Buffer.from('Content-Encoding: nonce\0'),12);
  const dec=createDecipheriv('aes-128-gcm',cek,nonce);
  dec.setAuthTag(packed.subarray(-16));
  const clear=Buffer.concat([dec.update(packed.subarray(86,-16)),dec.final()]);
  assert.equal(clear.at(-1),2);
  return JSON.parse(clear.subarray(0,-1).toString('utf8'));
}
function checkVapid(req, publicKey) {
  const [,jwt,key]=/^vapid t=([^,]+), k=(.+)$/.exec(req.headers.Authorization);
  assert.equal(key,publicKey);
  const [head,body,sig]=jwt.split('.');
  const claims=JSON.parse(Buffer.from(body,'base64url'));
  assert.equal(claims.aud,'https://web.push.apple.com');
  assert.equal(claims.sub,'mailto:kingdomcircuit@gmail.com');
  const raw=Buffer.from(key,'base64url');
  const pub=createPublicKey({format:'jwk',key:{kty:'EC',crv:'P-256',x:raw.subarray(1,33).toString('base64url'),y:raw.subarray(33).toString('base64url')}});
  assert.equal(verify('sha256',Buffer.from(head+'.'+body),{key:pub,dsaEncoding:'ieee-p1363'},Buffer.from(sig,'base64url')),true);
}
function call(env,path,credential,input,fetcher) {
  const init=input===undefined ? {} : {method:'POST',headers:{origin:'https://alerts.example','content-type':'application/json',
    ...(credential && {authorization:'Bearer '+credential})},body:JSON.stringify(input)};
  return routePush(new Request('https://alerts.example/api/push/'+path,init),env,fetcher);
}
test('random browser key interoperates with independent RFC8291 decoder and ES256 verifier; provider acceptance and displayed are distinct',async()=>{
  const env=database(), device=token(), browser=subscription();
  const {publicKey}=await (await call(env,'key')).json();
  assert.deepEqual(await (await call(env,'key')).json(),{publicKey});
  const signup=await call(env,'subscribe',device,{subscription:browser.sub,...samplePrefs});
  assert.equal(signup.status,200);
  let receiptToken;
  const res=await call(env,'test',device,{},async (url,req)=>{
    assert.equal(url,browser.sub.endpoint);assert.equal(req.redirect,'manual');
    checkVapid(req,publicKey);
    const payload=decrypt(req,browser);assert.equal(payload.title,'Kingdom Circuit test');
    receiptToken=payload.receiptToken;
    return new Response(null,{status:201});
  });
  const reply=await res.json();assert.equal(res.status,202);
  assert.equal((await (await call(env,'status',device,{receiptId:reply.receiptId})).json()).state,'accepted');
  assert.equal((await call(env,'receipt',null,{receiptToken})).status,200);
  assert.equal((await (await call(env,'status',device,{receiptId:reply.receiptId})).json()).state,'displayed');
  assert.equal((await call(env,'test',device,{})).status,429);
  const other=token();assert.equal((await call(env,'subscribe',other,{subscription:browser.sub,...samplePrefs})).status,409);
  assert.equal((await call(env,'status',other,{receiptId:reply.receiptId})).status,404);
  assert.equal((await call(env,'unsubscribe',device,{})).status,200);
  assert.equal((await call(env,'unsubscribe',device,{})).status,200);
  assert.equal(env.sqlite.prepare('SELECT count(*) AS n FROM push_tests').get().n,0);
});
test('test and production notifications never send after opt out; replay does not duplicate, 429 can recover, expired subscription removed',async()=>{
  const env=database(), browser=subscription(), owner=token();
  await call(env,'subscribe',owner,{subscription:browser.sub,...samplePrefs});
  const {id}=env.sqlite.prepare('SELECT id FROM push_devices').get();
  const match={deviceId:id,showId:'concert-12',title:'Test show',body:'Show near you',url:'https://kingdomcircuit.com/event/test-show/'};
  let attempts=0;
  const send=async(url,r)=>{attempts++;assert.equal(decrypt(r,browser).url,match.url);return new Response(null,{status:201});};
  assert.deepEqual(await notifyMatches(env,[match,match],send),{accepted:1});assert.equal(attempts,1);
  assert.deepEqual(await notifyMatches(env,[{...match,showId:'another',url:'https://example.com/evil'}],send),{});
  const limited={...match,showId:'try-later'};
  assert.deepEqual(await notifyMatches(env,[limited],async()=>new Response(null,{status:429,headers:{'retry-after':'360'}})),{retry:1});
  assert.deepEqual(await notifyMatches(env,[limited],send),{});
  env.sqlite.prepare('UPDATE push_sent SET retry_at=0').run();
  assert.deepEqual(await notifyMatches(env,[limited],send),{accepted:1});
  const {updated_at}=env.sqlite.prepare('SELECT updated_at FROM push_devices').get();
  await call(env,'preferences',owner,{...samplePrefs,zip:'90210'});
  assert.deepEqual(await notifyMatches(env,[{...match,showId:'stale',preferencesUpdatedAt:updated_at}],send),{});
  const ambiguous={...match,showId:'ambiguous'};
  assert.deepEqual(await notifyMatches(env,[ambiguous],async()=>{throw new Error('connection interrupted');}),{uncertain:1});
  assert.deepEqual(await notifyMatches(env,[ambiguous],send),{});
  assert.deepEqual(await notifyMatches(env,[{...match,showId:'removed'}],async()=>new Response(null,{status:410})),{expired:1});
  assert.deepEqual(await notifyMatches(env,[{...match,showId:'no-device'}],send),{});
  assert.equal((await call(env,'test',owner,{})).status,404);
});
test('valid push service endpoints only, bounded inputs, same-origin modifications and independent persisted signing identity',async()=>{
  assert.equal(allowedEndpoint('https://fcm.googleapis.com/fcm/send/abcd:efgh'),true);
  assert.equal(allowedEndpoint('https://updates.push.services.mozilla.com/wpush/v2/go_hello'),true);
  assert.equal(allowedEndpoint('https://wns2-db5p.notify.windows.com/w/?token=abc%2F'),true);
  for(const bad of ['http://web.push.apple.com/token','https://127.0.0.1/token','https://evil.example/push.apple.com/',
    'https://web.push.apple.com@other.example/id','https://web.push.apple.com:9999/id','https://fcm.googleapis.com/v1/projects/q/messages:send',
    'https://other.notify.windows.com/secret','https://web.push.apple.com/x#secret']) assert.equal(allowedEndpoint(bad),false);
  const env=database();await ensurePushSchema(env);
  const configured=await newSigningKey();env.VAPID_PRIVATE_JWK=JSON.stringify(configured);
  assert.deepEqual(await (await call(env,'key')).json(),{publicKey:toBase64(publicBytes(configured))});
  assert.equal((await call(env,'subscribe',token(),{...samplePrefs,subscription:{endpoint:'https://example.com'}})).status,400);
  const hostile=new Request('https://alerts.example/api/push/subscribe',{method:'POST',headers:{origin:'https://evil.example'},body:'{}'});
  assert.equal((await routePush(hostile,env)).status,403);
  assert.equal((await call(env,'subscribe',token(),{...samplePrefs,subscription:subscription().sub,zip:'wrong'})).status,400);
  await cleanPushState(env);
});
