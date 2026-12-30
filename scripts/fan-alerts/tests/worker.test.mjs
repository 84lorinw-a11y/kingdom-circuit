import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { registerHooks } from 'node:module';

// No calls to the external catalog, Brevo or any live subscriber.
const hooks = registerHooks({resolve(specifier, context, next) {
  if (specifier === './catalog.mjs' && context.parentURL?.endsWith('/worker.mjs')) return {
    shortCircuit:true,url:'data:text/javascript,'+encodeURIComponent('export async function loadRelease() {throw Error("no network");} export async function lookupZip() {return {lat:34,lon:-118}}')
  };
  return next(specifier,context);
}});
const {default:worker,sync,drain}=await import('../worker.mjs'); hooks.deregister();
const day=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const artist={id:'/artists/test/',name:'Test'};
const base={id:'first',aliases:[],title:'First show',public:true,artistPaths:[artist.id],lat:34,lon:-118,location:'Los Angeles, CA',date:'2099-01-01',path:'/event/first/'};
function harness(t){
  const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync(new URL('../schema.sql',import.meta.url),'utf8'));
  function prepare(sql){
    const query=db.prepare(sql);let args=[];
    return {bind(...values){args=values;return this;},first(){return query.get(...args)||null;},
      all(){return {results:query.all(...args)};},run(){return {meta:{changes:query.run(...args).changes}};}};
  }
  const env={DB:{prepare,batch(items){db.exec('BEGIN');try{const r=items.map(s=>s.run());db.exec('COMMIT');return r;}
    catch(e){db.exec('ROLLBACK');throw e;}}},APP_ORIGIN:'https://alerts.example',ENABLED:'1',TOKEN_SECRET:'unit-test-secret',
    REPLY_TO_EMAIL:'fan-replies@example.org',MAILING_ADDRESS:'100 Test St, Example City',BREVO_API_KEY:'test',ALERTS_SYNC_SECRET:'sync',SENDER_EMAIL:'test@example.org',DAILY_CAP:'300'};
  const sent=[];let status=201;
  t.mock.method(globalThis,'fetch',async(url, options)=>{
    assert.equal(url,'https://api.brevo.com/v3/smtp/email');
    sent.push(JSON.parse(options.body));return Response.json({messageId:'test'},{status});
  });
  async function post(action,values){
    const response=await worker.fetch(new Request(env.APP_ORIGIN+'/api/'+action,{method:'POST',headers:{'content-type':'application/json','cf-connecting-ip':'192.0.2.1'},
      body:JSON.stringify(values)}),env);return {status:response.status,body:await response.json()};
  }
  const prefs={email:'test@example.org',artistIds:[artist.id],zip:'90210',radius:25,consent:true};
  const release=(name,shows)=>sync(env,name,async()=>({releaseId:name,day,artists:[artist],shows}));
  async function setup(){
    assert.equal((await release('r1',[base])).baseline,true);
    assert.equal((await post('subscribe',prefs)).status,202);
    const token=sent[0].textContent.match(/#confirm=([^\s]+)/)[1];
    const response=await post('confirm',{token});assert.equal(response.status,200);
    db.exec('UPDATE fans SET confirmed=confirmed-60');
    return response.body.manageToken;
  }
  return {db,env,sent,post,prefs,release,setup,setStatus(v){status=v;}};
}
test('confirmed signup, baseline, matching, dedupe and unsubscribe',async t=>{
  const h=harness(t),manageToken=await h.setup();
  assert.deepEqual(await drain(h.env),{outcomes:{}});
  const newer={...base,id:'new',path:'/event/new/',title:'Second show'};
  await h.release('r2',[base,newer,{...newer,id:'other-id',aliases:['new']},
    {...base,id:'private',path:'/event/private/',public:false},{...base,id:'far',path:'/event/far/',lat:40,lon:-73},
    {...base,id:'unknownloc',path:'/event/no-location/',lat:null},{...base,id:'different',path:'/event/no-artist/',artistPaths:[]}]);
  assert.deepEqual(await drain(h.env),{outcomes:{sent:1}});
  assert.equal(h.sent[1].replyTo.email,'fan-replies@example.org');assert.match(h.sent[1].textContent,/100 Test St/);assert.match(h.sent[1].textContent,/Second show/);assert.doesNotMatch(h.sent[1].textContent,/First show/);
  assert.deepEqual(await drain(h.env),{outcomes:{}});
  const manage=await h.post('manage',{token:manageToken});
  assert.equal(manage.body.zip,'90210');
  assert.equal((await h.post('unsubscribe',{token:manageToken})).status,400);
  assert.equal((await h.post('unsubscribe',{token:manage.body.unsubscribeToken})).status,200);
  assert.equal(h.db.prepare('select count(*) as n from fans').get().n,0);
  assert.equal((await h.post('manage',{token:manageToken})).status,400);
});
test('declined email capacity delays pending shows, ambiguous provider failure never sends twice',async t=>{
  const h=harness(t);await h.setup();
  await h.release('r2',[base,{...base,id:'b',path:'/event/b/'}]);
  h.env.DAILY_CAP='1';assert.deepEqual(await drain(h.env),{outcomes:{quota:1}});
  h.env.DAILY_CAP='300';h.setStatus(503);
  assert.deepEqual(await drain(h.env),{outcomes:{uncertain:1}});
  assert.deepEqual(await drain(h.env),{outcomes:{}});
  assert.equal(h.sent.length,2);
});
test('confirmed preferences cannot be changed by repeating an unauthenticated signup',async t=>{
  const h=harness(t);const token=await h.setup();
  await h.post('subscribe',{...h.prefs,radius:150});
  assert.equal((await h.post('manage',{token})).body.radius,25);
  assert.equal((await h.post('preferences',{...h.prefs,radius:100,token})).status,200);
  assert.equal((await h.post('manage',{token})).body.radius,100);
  assert.equal((await h.post('subscribe',{...h.prefs,consent:false})).status,400);
});
test('joining two known identities preserves an already-sent fan alert',async t=>{
  const h=harness(t);await h.setup();
  const a={...base,id:'a',path:'/event/a/'};const b={...base,id:'b',path:'/event/b/'};
  await h.release('r2',[base,a,b]);await drain(h.env);
  await h.release('r3',[base,{...a, aliases:['b',b.path]}]);
  const rows=h.db.prepare('SELECT show,digest FROM pending').all();
  assert.equal(rows.length,1);assert.equal(rows[0].show,'a');assert.ok(rows[0].digest);
  assert.deepEqual(await drain(h.env),{outcomes:{}});
  assert.equal(h.db.prepare("SELECT id FROM aliases WHERE alias='b'").get().id,'a');
});
test('authenticated compact release sync seeds baseline, rejects stale updates and untrusted requests',async t=>{
  const h=harness(t);const api=async(path,body,key='sync')=>{
    const r=await worker.fetch(new Request('https://alerts.example/api/alerts/'+path,{method:'POST',
      headers:{'authorization':'Bearer '+key,'content-type':'application/json'},body:JSON.stringify(body)}),h.env);
    return [r.status,await r.json()];
  };
  const snapshot={releaseId:'release-one',day,artists:[artist],shows:[base]};
  assert.equal((await api('sync',{releaseId:snapshot.releaseId,snapshot},'bad'))[0],403);
  const status=await api('status',{});assert.equal(status[1].releaseId,'');
  assert.equal((await api('sync',{previousRelease:'',releaseId:snapshot.releaseId,snapshot}))[1].baseline,true);
  assert.equal((await api('sync',{previousRelease:'',releaseId:snapshot.releaseId,snapshot}))[1].alreadySynced,true);
  assert.equal((await api('sync',{previousRelease:'',releaseId:'release-two',snapshot:{...snapshot,releaseId:'release-two'}}))[0],409);
  delete h.env.MAILING_ADDRESS;
  assert.equal((await h.post('subscribe',h.prefs)).status,503);
  assert.equal(h.sent.length,0);
});
test('unsubscribe invalidates the old confirmation even when the same address signs up again',async t=>{
  const h=harness(t);const manage=await h.setup();
  const oldConfirm=h.sent[0].textContent.match(/#confirm=([^\s]+)/)[1];
  const unsubscribeToken=(await h.post('manage',{token:manage})).body.unsubscribeToken;
  await h.post('unsubscribe',{token:unsubscribeToken});
  await h.post('subscribe',h.prefs);
  assert.equal((await h.post('confirm',{token:oldConfirm})).status,400);
  assert.equal(h.db.prepare('SELECT confirmed FROM fans').get().confirmed,null);
  assert.equal((await h.post('manage',{token:manage})).status,400);
});
test('provider suppression rejects forged callbacks and prevents fresh access or digest mail',async t=>{
  const h=harness(t);await h.setup();h.env.BREVO_WEBHOOK_SECRET='hook';
  const callback=key=>worker.fetch(new Request(h.env.APP_ORIGIN+'/api/alerts/provider-events',{
    method:'POST',headers:{'authorization':'Bearer '+key,'content-type':'application/json'},
    body:JSON.stringify({event:'spam',email:h.prefs.email})}),h.env);
  assert.equal((await callback('forged')).status,403);
  assert.equal((await callback('hook')).status,200);
  await h.release('r2',[base,{...base,id:'new',path:'/event/new/'}]);await drain(h.env);
  await h.post('subscribe',h.prefs);assert.equal(h.sent.length,1);
  assert.equal(h.db.prepare('SELECT COUNT(*) AS count FROM fans').get().count,0);
});
test('late matches roll into next digest, while old and now-private concerts drop out',async t=>{
  const h=harness(t);await h.setup();
  const a={...base,id:'a',title:'First digest',path:'/event/a/'};
  await h.release('r2',[base,a]);await drain(h.env);
  const b={...base,id:'b',title:'Later match',path:'/event/b/'};
  const c={...base,id:'c',title:'Private tomorrow',path:'/event/c/'};
  const d={...base,id:'d',title:'Expired before next digest',path:'/event/d/',date:day};
  await h.release('r3',[base,a,b,c,d]);assert.deepEqual(await drain(h.env),{outcomes:{}});
  t.mock.timers.enable({apis:['Date'],now:Date.now()+86400*1000});
  const tomorrow=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  await sync(h.env,'r4',async()=>({releaseId:'r4',day:tomorrow,artists:[artist],shows:[base,a,b,{...c,public:false},d]}));
  assert.deepEqual(await drain(h.env),{outcomes:{sent:1}});
  assert.match(h.sent[2].textContent,/Later match/);
  assert.doesNotMatch(h.sent[2].textContent,/First digest|Private tomorrow|Expired before next digest/);
});
test('pre-send lock is recoverable; interrupted provider send is marked uncertain',async t=>{
  const h=harness(t);await h.setup();
  const b={...base,id:'b',path:'/event/b/'};
  await h.release('r2',[base,b]);
  const fan=h.db.prepare('SELECT id FROM fans').get().id,id=fan+':'+day;
  h.db.prepare("INSERT INTO mail(id,fan,kind,day,state,attempted) VALUES(?,?,'digest',?,'preparing',0)").run(id,fan,day);
  h.db.prepare('UPDATE pending SET digest=?').run(id);
  assert.deepEqual(await drain(h.env),{outcomes:{sent:1}});
  h.db.prepare("UPDATE mail SET state='sending',attempted=0 WHERE id=?").run(id);
  assert.deepEqual(await drain(h.env),{outcomes:{}});
  assert.equal(h.db.prepare('SELECT state FROM mail WHERE id=?').get(id).state,'uncertain');
  assert.equal(h.sent.length,2);
});
test('new public access and a first usable location notify once without replaying the baseline',async t=>{
  const h=harness(t), before=h.sent.length;
  const unlocated={...base,id:'unlocated',title:'Venue announced',path:'/event/unlocated/',lat:null,lon:null};
  const privateShow={...base,id:'private',title:'Opened to the public',path:'/event/private/',public:false};
  const roster=[base,unlocated,privateShow];
  await h.release('r1',roster);
  await h.post('subscribe',h.prefs);
  const confirm=h.sent[before].textContent.match(/#confirm=([^\s]+)/)[1];
  assert.equal((await h.post('confirm',{token:confirm})).status,200);
  await h.release('r2',roster);
  assert.deepEqual(await drain(h.env),{outcomes:{}});
  const eligible=[base,{...unlocated,lat:34,lon:-118},{...privateShow,public:true}];
  await h.release('r3',eligible);
  assert.deepEqual(await drain(h.env),{outcomes:{sent:1}});
  assert.match(h.sent[1].textContent,/Venue announced/);
  assert.match(h.sent[1].textContent,/Opened to the public/);
  assert.doesNotMatch(h.sent[1].textContent,/First show/);
  assert.equal(h.db.prepare("SELECT first_release FROM shows WHERE id='unlocated'").get().first_release,'r1');
  await h.release('r4',roster);
  await h.release('r5',eligible);
  assert.equal(h.db.prepare('SELECT COUNT(*) AS n FROM pending WHERE digest IS NULL').get().n,0);
});
