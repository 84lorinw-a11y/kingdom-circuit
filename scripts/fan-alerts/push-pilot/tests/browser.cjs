const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const {chromium}=require('playwright');
const origin='https://kc-push-ui.test';
const pub=path.join(__dirname,'../public');
const roster=Array.from({length:532},(_,i)=>({id:'/artists/'+(i===0?'hulvey':i===1?'jackie-hill-perry':'artist-'+i)+'/',name:i===0?'Hulvey':i===1?'Jackie Hill Perry':'Artist '+i}));
const tokenRE=/^Bearer [A-Za-z0-9_-]{43}$/;
async function intercept(page, requests) {
  await page.route(origin+'/**', async route=>{
    const req=route.request(), url=new URL(req.url());
    if(url.pathname.startsWith('/api/')) {
      const body=req.postDataJSON() || {};
      requests.push({path:url.pathname,body,token:req.headers().authorization});
      let data={ok:true};
      if(url.pathname==='/api/artists') data={artists:roster};
      if(url.pathname==='/api/shows') data={shows:body.zip==='90001'?[{id:'e',title:'CHH Weekend',url:'https://kingdomcircuit.com/event/chh-weekend/',when:'Sat, January 16, 2027',date:'2027-01-16',venue:'Test Venue',location:'Los Angeles, CA',age:'All ages'}]:[]};
      if(url.pathname==='/api/push/key') data={publicKey:'BKp0ZXN0'};
      if(url.pathname==='/api/push/test') data={ok:true,accepted:true,receiptId:'fixture'};
      if(url.pathname==='/api/push/status') data={state:'displayed'};
      return route.fulfill({json:data});
    }
    const file=path.join(pub,url.pathname==='/'?'index.html':url.pathname.slice(1));
    const types={'.css':'text/css','.js':'application/javascript','.html':'text/html','.png':'image/png','.webmanifest':'application/manifest+json'};
    if(!fs.existsSync(file) || !fs.statSync(file).isFile()) return route.fulfill({status:404});
    return route.fulfill({body:fs.readFileSync(file),contentType:types[path.extname(file)]});
  });
}
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN});
  try {
    const requests=[],errors=[];
    const page=await browser.newPage({viewport:{width:375,height:812}});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    await page.addInitScript(()=>{
      let permission='default';
      const fakeSub={toJSON:()=>({endpoint:'https://push.example.test/x',keys:{p256dh:'example',auth:'example'}}),unsubscribe:async()=>{localStorage.removeItem('test-sub');return true;}};
      const reg={pushManager:{getSubscription:async()=>localStorage.getItem('test-sub')?fakeSub:null,subscribe:async()=>{if(!navigator.userActivation.isActive)throw Error('Subscription must be requested directly by a user gesture.');permission='granted';localStorage.setItem('test-sub','1');return fakeSub;}}};
      Object.defineProperty(navigator,'serviceWorker',{value:{register:async()=>reg,ready:Promise.resolve(reg)}});
      Object.defineProperty(window,'PushManager',{value:class FakePushManager{}});
      Object.defineProperty(window,'Notification',{value:{requestPermission:async()=>{permission='granted';return permission;},get permission(){return permission;}}});
    });
    await intercept(page,requests);
    await page.goto(origin+'/?artist=hulvey');
    assert.equal(await page.title(),'My shows | Kingdom Circuit');
    await page.getByRole('button',{name:'Remove Hulvey'}).waitFor();
    await page.getByRole('searchbox').fill('Jackie');
    await page.getByRole('checkbox',{name:'Jackie Hill Perry'}).check();
    await page.getByLabel('U.S. ZIP code').fill('90001');
    await page.getByRole('button',{name:'Show my matches'}).click();
    await page.getByText('Admission: All ages').waitFor();
    assert.equal(await page.getByRole('link',{name:'CHH Weekend'}).getAttribute('href'),'https://kingdomcircuit.com/event/chh-weekend/');
    await page.getByRole('button',{name:'Turn on notifications'}).click();
    await page.getByText('Notifications are on for this device.').waitFor();
    const req=requests.find(r=>r.path==='/api/push/subscribe');
    assert.deepEqual(req.body.artistIds,['/artists/hulvey/','/artists/jackie-hill-perry/']); assert.match(req.token,tokenRE);
    await page.getByRole('button',{name:'Send a test notification'}).click();
    await page.getByText(/This device reported displaying/).waitFor();
    await page.getByRole('button',{name:'Edit preferences'}).click();
    await page.getByLabel('U.S. ZIP code').fill('99999');
    await page.getByRole('button',{name:'Show my matches'}).click();
    await page.getByText('No upcoming public shows match these choices yet.').waitFor();
    assert.equal(requests.find(r=>r.path==='/api/push/preferences').body.zip,'99999');
    await page.getByRole('button',{name:'Turn off notifications'}).click();
    await page.getByText('Notifications are off. Your artist choices are saved here.').waitFor();
    assert.equal(requests.find(r=>r.path==='/api/push/unsubscribe').token,req.token);
    await page.goto(origin);
    await page.getByText(/within 50 miles of 99999/i).waitFor();
    assert.equal(await page.locator('input[type=email], input[type=tel]').count(),0);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.setViewportSize({width:1365,height:768}); await page.getByRole('button',{name:'Edit preferences'}).click();
    await page.getByRole('button',{name:'Show more artists'}).click();assert.equal(await page.locator('.match').count(),20);
    await page.getByRole('searchbox').fill('unfound artist');await page.getByText('No artists match this search.').waitFor();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert.deepEqual(errors,[]);

    const iphone=await browser.newPage({viewport:{width:390,height:844},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1'});
    await intercept(iphone,[]);
    await iphone.goto(origin+'/?artist=hulvey');
    await iphone.getByLabel('U.S. ZIP code').fill('90001');await iphone.getByRole('button',{name:'Show my matches'}).click();
    await iphone.getByText(/On iPhone, notifications work from the Home Screen/).waitFor();
    await iphone.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>window.fixtureClipboard=t}}));
    await iphone.getByRole('button',{name:'Copy my artist and area choices'}).click();
    const portable=await iphone.evaluate(()=>window.fixtureClipboard);
    assert.deepEqual(Object.keys(JSON.parse(portable.replace('KC-MY-SHOWS ',''))).sort(),['artistIds','radius','zip']);
    await iphone.evaluate(()=>localStorage.clear()); await iphone.goto(origin);
    await iphone.getByText('Restore my choices',{exact:true}).click();
    await iphone.getByLabel('Paste the choices you copied from this pilot').fill(portable);
    await iphone.getByRole('button',{name:'Restore choices'}).click();
    await iphone.getByRole('button',{name:'Remove Hulvey'}).waitFor();
    assert.equal(await iphone.getByLabel('U.S. ZIP code').inputValue(),'90001');
  } finally {await browser.close();}
  const handlers={},messages=[],receipts=[],opened=[];
  const context={URL,self:{registration:{scope:origin+'/',showNotification:async(title,options)=>messages.push({title,options})},addEventListener:(name,handler)=>{handlers[name]=handler;}},
    clients:{matchAll:async()=>[],openWindow:async u=>opened.push(u)},fetch:async(url,opts)=>{receipts.push(JSON.parse(opts.body));return {ok:true};}};
  vm.runInNewContext(fs.readFileSync(path.join(pub,'sw.js'),'utf8'),context);
  let pending;
  handlers.push({data:{json:()=>({title:'My show',body:'Found nearby',url:'https://kingdomcircuit.com/event/my-show/',receiptToken:'fixture'})},waitUntil:p=>pending=p}); await pending;
  assert.equal(messages[0].options.data.url,'https://kingdomcircuit.com/event/my-show/'); assert.deepEqual(receipts,[{receiptToken:'fixture'}]);
  handlers.notificationclick({notification:{close:()=>{},data:{url:'https://other.example.test/'}},waitUntil:p=>pending=p});await pending;assert.equal(opened[0],origin+'/');
  assert.equal('fetch' in handlers,false);
  console.log('Passed desktop/mobile browser flows, iPhone preferences handoff, empty area, consent, local reload, test receipt, update and unsubscribe; worker display/click/receipt fixtures passed. Physical push requires owner device.');
})().catch(e=>{console.error(e);process.exitCode=1;});
