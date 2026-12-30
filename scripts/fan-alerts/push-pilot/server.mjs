import {fromBase64, newSigningKey, publicBytes, pushRequest, toBase64} from './web-push.mjs';
import {pushSchema} from './push-schema.mjs';
import {readPilotCatalog, validCatalogPreferences} from './catalog.mjs';

const now = () => Math.floor(Date.now()/1000);
const randomToken = () => toBase64(crypto.getRandomValues(new Uint8Array(32)));
const sql = (env,query,...args) => env.DB.prepare(query).bind(...args);
const initialized = new WeakMap();
export async function ensurePushSchema(env) {
  if (!initialized.has(env.DB)) {
    const ready = env.DB.batch(pushSchema.map(q=>env.DB.prepare(q))).catch(error=>{
      initialized.delete(env.DB); throw error;
    });
    initialized.set(env.DB,ready);
  }
  await initialized.get(env.DB);
}
class HttpError extends Error {
  constructor(status,message) {super(message); this.status=status;}
}
function requireThat(ok,status,message) { if (!ok) throw new HttpError(status,message); }
const json = (value,status=200) => Response.json(value,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const digest = async data => toBase64(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(data)));

async function signingKey(env) {
  if (env.VAPID_PRIVATE_JWK) return JSON.parse(env.VAPID_PRIVATE_JWK);
  let saved = await sql(env,'SELECT private_jwk FROM push_keys WHERE slot=1').first();
  if (!saved) {
    const generated = await newSigningKey();
    await sql(env,'INSERT OR IGNORE INTO push_keys(slot,private_jwk) VALUES(1,?)',JSON.stringify(generated)).run();
    saved = await sql(env,'SELECT private_jwk FROM push_keys WHERE slot=1').first();
  }
  return JSON.parse(saved.private_jwk);
}
export function allowedEndpoint(value) {
  if (typeof value !== 'string' || value.length>2048) return false;
  let u;
  try {u=new URL(value);} catch {return false;}
  if (u.protocol!=='https:' || u.username || u.password || u.port || u.hash || u.href!==value) return false;
  if (u.hostname==='fcm.googleapis.com') return /^\/(?:fcm\/send|wp)\/[\w:-]+$/.test(u.pathname) && !u.search;
  if (u.hostname==='updates.push.services.mozilla.com') return /^\/wpush\/v[12]\/[\w-]+(?:=|%3D){0,2}$/.test(u.pathname) && !u.search;
  if (u.hostname==='web.push.apple.com') return /^\/[\w-]+(?:=|%3D){0,2}$/.test(u.pathname) && !u.search;
  return /^(?:[a-z0-9-]+\.)+notify\.windows\.com$/.test(u.hostname) && u.pathname==='/w/' && u.searchParams.has('token');
}
async function subscriptionInput(raw) {
  requireThat(raw && allowedEndpoint(raw.endpoint),400,'This browser’s push service is unsupported.');
  try {
    const pub=fromBase64(raw.keys.p256dh), auth=fromBase64(raw.keys.auth);
    if(pub.length!==65 || pub[0]!==4 || auth.length!==16) throw new Error();
    await crypto.subtle.importKey('raw',pub,{name:'ECDH',namedCurve:'P-256'},false,[]);
  } catch {throw new HttpError(400,'Please renew this device’s notification permission.');}
  return {endpoint:raw.endpoint,keys:{p256dh:raw.keys.p256dh,auth:raw.keys.auth}};
}
async function preferences(env,input) {
  const {artistIds,zip,radius}=input;
  const {artists}=await readPilotCatalog(env);
  requireThat(validCatalogPreferences(input,artists),400,'Choose 1–50 listed artists, a valid U.S. ZIP, and a distance.');
  return JSON.stringify({artistIds:[...new Set(artistIds)],zip,radius});
}
async function body(req) {
  requireThat(req.headers.get('content-type')?.includes('application/json'),415,'Use a JSON request.');
  requireThat(Number(req.headers.get('content-length'))<=12000,413,'Request too large.');
  const reader=req.body?.getReader();
  requireThat(reader,400,'Missing request.');
  const decoder=new TextDecoder(); let length=0, text='';
  while(true) {
    const {done,value}=await reader.read();
    if(done) break;
    length+=value.length;
    if(length>12000) {await reader.cancel(); throw new HttpError(413,'Request too large.');}
    text+=decoder.decode(value,{stream:true});
  }
  let parsed;
  try {parsed=JSON.parse(text+decoder.decode());} catch {throw new HttpError(400,'Invalid request.');}
  requireThat(parsed && typeof parsed==='object' && !Array.isArray(parsed),400,'Invalid request.');
  return parsed;
}
async function deviceId(req) {
  const token=req.headers.get('authorization')?.match(/^Bearer ([A-Za-z0-9_-]{43})$/)?.[1];
  requireThat(token,401,'This device needs to enable notifications first.');
  return digest('device:'+token);
}
async function limit(env,label,identifier,seconds,max) {
  const time=now(), bucket=await digest(label+':'+Math.floor(time/seconds)+':'+identifier);
  const change=await sql(env,`INSERT INTO push_rates(bucket,hits,expires) VALUES(?,1,?)
    ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 WHERE hits<?`,bucket,time+seconds,max).run();
  requireThat(change.meta.changes,429,'Please wait and try again later.');
}
async function lookup(env,id) {
  const device=await sql(env,'SELECT * FROM push_devices WHERE id=?',id).first();
  requireThat(device,404,'Notifications are off for this device.');
  return device;
}
async function enroll(env,id,input) {
  const prefs=await preferences(env,input), sub=await subscriptionInput(input.subscription), time=now();
  // Re-enrolling with the same management token is safe. A different token cannot take this endpoint.
  const result=await sql(env,`INSERT INTO push_devices (id,endpoint,keys,preferences,created_at,updated_at)
    SELECT ?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM push_devices WHERE endpoint=? AND id<>?)
    ON CONFLICT(id) DO UPDATE SET endpoint=excluded.endpoint,keys=excluded.keys,preferences=excluded.preferences,
    updated_at=CASE WHEN push_devices.preferences<>excluded.preferences THEN MAX(excluded.updated_at,push_devices.updated_at+1)
    ELSE push_devices.updated_at END`,id,sub.endpoint,JSON.stringify(sub.keys),prefs,time,time,sub.endpoint,id).run();
  requireThat(result.meta.changes,409,'Please turn off the old subscription on this browser and enable it again.');
}
async function transmit(env,device,payload,fetcher) {
  if (!allowedEndpoint(device.endpoint)) return {state:'failed'};
  const request=await pushRequest({endpoint:device.endpoint,keys:JSON.parse(device.keys)},payload,await signingKey(env));
  let response;
  try {response=await fetcher(device.endpoint,request);} catch {return {state:'uncertain'};}
  if(response.ok) return {state:'accepted'};
  if(response.status===404 || response.status===410) {
    await sql(env,'DELETE FROM push_devices WHERE id=? AND endpoint=?',device.id,device.endpoint).run();
    return {state:'expired'};
  }
  if(response.status===429) {
    const value=response.headers.get('retry-after') || '';
    const wait=/^\d+$/.test(value) ? Number(value) : Math.ceil((Date.parse(value)-Date.now())/1000);
    return {state:'retry',retryAt:now()+Math.max(60,Number.isFinite(wait)?Math.min(wait,86400):300)};
  }
  return {state:response.status>=500 ? 'uncertain' : 'failed'};
}
async function testDevice(env,device,fetcher) {
  const id=crypto.randomUUID(), receiptToken=randomToken(), time=now();
  const result=await sql(env,`INSERT INTO push_tests(id,device_id,receipt_hash,created_at,state)
    SELECT ?,?,?,?,'sending' WHERE EXISTS(SELECT 1 FROM push_devices WHERE id=? AND endpoint=?)
    AND NOT EXISTS(SELECT 1 FROM push_tests WHERE device_id=? AND created_at>?)`,
    id,device.id,await digest(receiptToken),time,device.id,device.endpoint,device.id,time-45).run();
  requireThat(result.meta.changes,429,'Please wait a minute before sending another test.');
  const outcome=await transmit(env,device,{title:'Kingdom Circuit test',body:'Show alerts are working on this device.',
    url:'/',tag:'kc-test-'+id,receiptToken},fetcher);
  await sql(env,"UPDATE push_tests SET state=? WHERE id=? AND state='sending'",outcome.state,id).run();
  if(outcome.state==='uncertain') return json({ok:true,accepted:false,receiptId:id,state:'uncertain'},202);
  requireThat(outcome.state==='accepted',outcome.state==='expired'?410:503,
    outcome.state==='expired'?'This device subscription expired. Please turn alerts on again.':'Your push service could not accept the test. Please try again later.');
  return json({ok:true,accepted:true,receiptId:id,state:'accepted'},202);
}
function safeShowUrl(value) {
  try {
    const url=new URL(value,'https://kingdomcircuit.com');
    return url.origin==='https://kingdomcircuit.com' && !url.username && !url.password && /^\/event\/[a-z0-9_-]+\/$/.test(url.pathname) ?
      url.origin+url.pathname : null;
  } catch {return null;}
}
// A provider timeout is ambiguous. Keep the claim to prevent duplicate alerts.
// A documented provider rate limit is retryable when this match is replayed.
export async function notifyMatches(env,matches,fetcher=fetch) {
  await ensurePushSchema(env);
  const outcomes={};
  for(const item of matches) {
    const url=safeShowUrl(item.url);
    if(!url || typeof item.showId!=='string' || !item.showId || item.showId.length>256) continue;
    const device=await sql(env,'SELECT * FROM push_devices WHERE id=?',item.deviceId).first();
    if(!device || (item.preferencesUpdatedAt!=null && item.preferencesUpdatedAt!==device.updated_at)) continue;
    const claim=await sql(env,`INSERT INTO push_sent(device_id,show_id,state) SELECT ?,?,'sending'
      WHERE EXISTS(SELECT 1 FROM push_devices WHERE id=? AND updated_at=? AND endpoint=?)
      ON CONFLICT(device_id,show_id) DO UPDATE SET state='sending' WHERE state='retry' AND retry_at<=?`,
      device.id,item.showId,device.id,device.updated_at,device.endpoint,now()).run();
    if(!claim.meta.changes) continue;
    const outcome=await transmit(env,device,{title:String(item.title || 'New show near you').slice(0,120),
      body:String(item.body || '').slice(0,380),url,tag:'kc-show-'+(await digest(item.showId)).slice(0,20)},fetcher);
    await sql(env,'UPDATE push_sent SET state=?, retry_at=? WHERE device_id=? AND show_id=?',
      outcome.state,outcome.retryAt || 0,device.id,item.showId).run();
    outcomes[outcome.state]=(outcomes[outcome.state] || 0)+1;
  }
  return outcomes;
}
export async function routePush(req,env,fetcher=fetch) {
  const url=new URL(req.url), path=url.pathname;
  if(!path.startsWith('/api/push/')) return null;
  try {
    await ensurePushSchema(env);
    if(path==='/api/push/key' && req.method==='GET') return json({publicKey:toBase64(publicBytes(await signingKey(env)))});
    requireThat(req.method==='POST',405,'POST required.');
    requireThat(!req.headers.has('origin') || req.headers.get('origin')===url.origin,403,'Use the Kingdom Circuit website.');
    const input=await body(req);
    if(path==='/api/push/receipt') {
      requireThat(typeof input.receiptToken==='string' && /^[\w-]{43}$/.test(input.receiptToken),400,'Invalid receipt.');
      await sql(env,"UPDATE push_tests SET state='displayed' WHERE receipt_hash=? AND created_at>?",
        await digest(input.receiptToken),now()-86400).run();
      return json({ok:true});
    }
    const id=await deviceId(req);
    if(path==='/api/push/unsubscribe') {
      await sql(env,'DELETE FROM push_devices WHERE id=?',id).run();
      return json({ok:true});
    }
    if(path==='/api/push/subscribe') {
      await limit(env,'enroll',req.headers.get('cf-connecting-ip') || 'local',3600,12);
      await enroll(env,id,input); return json({ok:true});
    }
    const device=await lookup(env,id);
    if(path==='/api/push/preferences') {
      const prefs=await preferences(env,input);
      await sql(env,`UPDATE push_devices SET preferences=?, updated_at=MAX(?,updated_at+1)
        WHERE id=? AND preferences<>?`,prefs,now(),id,prefs).run();
      return json({ok:true});
    }
    if(path==='/api/push/test') {
      await limit(env,'test',id,86400,8);
      await limit(env,'test-site','all',86400,100);
      return await testDevice(env,device,fetcher);
    }
    if(path==='/api/push/status') {
      requireThat(typeof input.receiptId==='string' && input.receiptId.length===36,400,'Invalid test receipt.');
      const receipt=await sql(env,'SELECT state FROM push_tests WHERE id=? AND device_id=?',input.receiptId,id).first();
      requireThat(receipt,404,'Test not found.');
      return json({ok:true,state:receipt.state});
    }
    throw new HttpError(404,'Not found.');
  } catch(error) {
    if(error instanceof HttpError) return json({ok:false,error:error.message},error.status);
    return json({ok:false,error:'Device alerts are temporarily unavailable.'},503);
  }
}
export async function cleanPushState(env) {
  await ensurePushSchema(env);
  const time=now();
  await env.DB.batch([
    sql(env,'DELETE FROM push_tests WHERE created_at<?',time-2*86400),
    sql(env,'DELETE FROM push_rates WHERE expires<?',time)
  ]);
}
