const $ = id => document.getElementById(id);
const prefsKey = 'kc.my-shows.preferences.v1';
const tokenKey = 'kc.my-shows.device.v1';
const enrolledKey = 'kc.my-shows.enrolled.v1';
const testKey = 'kc.my-shows.test.v1';
const copyMark = 'KC-MY-SHOWS ';
const local = {
  read(key) { try { return localStorage.getItem(key); } catch { return null; } },
  write(key, value) {
    try { localStorage.setItem(key,value); return true; }
    catch { return false; }
  },
  remove(key) { try { localStorage.removeItem(key); } catch {} }
};
let saved, artists = [], selected = new Set(), limit = 8, registration, serverKey, active = false;
let pendingReceipt = local.read(testKey);
const isAppleMobile = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const mustInstall = isAppleMobile && !standalone;
const canPush = window.isSecureContext && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const clean = s => s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
let preparing = false;
function say(id, value = '') {
  $(id).textContent = value;
  $(id).hidden = !value;
}
async function api(path, data, auth) {
  const headers = {};
  const options = {cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',headers};
  if (data !== undefined) {
    headers['Content-Type'] = 'application/json';
    options.method = 'POST';
    options.body = JSON.stringify(data);
  }
  if (auth) headers.Authorization = 'Bearer ' + auth;
  let response;
  try { response = await fetch('/api/' + path,options); }
  catch { throw Error('Could not reach Kingdom Circuit. Check your connection and try again.'); }
  const result = await response.json().catch(() => ({}));
  if (!response.ok || result.ok === false) {
    const error = Error(result.error || 'Could not complete this request. Please try again.');
    error.status = response.status;
    throw error;
  }
  return result;
}
function normalizePrefs(input) {
  if (!input || !Array.isArray(input.artistIds) || input.artistIds.length > 50 ||
      !/^\d{5}$/.test(input.zip) || typeof input.zip !== 'string' || ![25,50,100,150].includes(input.radius)) return null;
  const known = new Set(artists.map(a => a.id));
  const ids = [...new Set(input.artistIds.filter(id => known.has(id)))];
  return ids.length ? {artistIds:ids,zip:input.zip,radius:input.radius} : null;
}
function deviceToken(create = false) {
  let token = local.read(tokenKey);
  if (!token && create) {
    const bytes = crypto.getRandomValues(new Uint8Array(32));
    token = btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
    if (!local.write(tokenKey,token)) throw Error('Allow this site to save preferences on this device before turning on notifications.');
  }
  return token;
}
function artistResults() {
  const query = clean($('artist').value);
  const matches = artists.filter(a => !query || a.search.includes(query));
  $('matches').replaceChildren();
  say('match-count', matches.length ? 'Showing ' + Math.min(limit,matches.length) + ' of ' + matches.length + ' artists' : 'No artists match this search.');
  $('more').hidden = matches.length <= limit;
  for (const artist of matches.slice(0,limit)) {
    const label = document.createElement('label'), check = document.createElement('input');
    label.className='match';
    check.type='checkbox';
    check.checked=selected.has(artist.id);
    check.addEventListener('change',() => {
      if (check.checked && selected.size >= 50) {
        check.checked=false;
        return say('problem','You can follow up to 50 artists.');
      }
      check.checked ? selected.add(artist.id) : selected.delete(artist.id);
      updatePicked();
    });
    label.append(check,document.createTextNode(artist.name));
    $('matches').append(label);
  }
}
function updatePicked() {
  $('selected').replaceChildren();
  for (const id of selected) {
    const name = artists.find(a => a.id === id)?.name;
    if (!name) continue;
    const li = document.createElement('li'), btn = document.createElement('button');
    btn.type='button'; btn.textContent=name+' ×'; btn.setAttribute('aria-label','Remove '+name);
    btn.addEventListener('click',() => {selected.delete(id);updatePicked();artistResults();$('artist').focus();});
    li.append(btn); $('selected').append(li);
  }
}
function editor(value, focus = false) {
  selected=new Set(value?.artistIds || []);
  $('zip').value=value?.zip || ''; $('radius').value=String(value?.radius || 50);
  $('artist').value=''; limit=8;
  updatePicked();artistResults();
  $('settings').hidden=false; $('feed').hidden=true; $('alerts').hidden=true;
  $('cancel').hidden=!saved; $('restore').hidden=!mustInstall && !isAppleMobile;
  if (focus) $('artist').focus();
}
function renderFeed(shows) {
  $('settings').hidden=true; $('feed').hidden=false; $('alerts').hidden=false;
  const names=artists.filter(a => saved.artistIds.includes(a.id)).map(a => a.name);
  const followed=names.length<=3 ? names.join(', ') : names.slice(0,2).join(', ')+' and '+(names.length-2)+' more';
  $('feed-description').textContent=followed+' · Within '+saved.radius+' miles of '+saved.zip;
  $('shows').replaceChildren();
  if (!shows.length) {
    const li=document.createElement('li');li.textContent='No upcoming public shows match these choices yet.';
    $('shows').append(li);
  }
  for (const show of shows) {
    let target;
    try { target=new URL(show.url); } catch { continue; }
    if (target.origin!=='https://kingdomcircuit.com' || !target.pathname.startsWith('/event/')) continue;
    const li=document.createElement('li'), time=document.createElement('time'), link=document.createElement('a');
    time.dateTime=show.date; time.textContent=show.when || show.date;
    link.href=target.href;link.textContent=show.title;
    li.append(time,link);
    for (const item of [[show.venue,show.location].filter(Boolean).join(' · '),show.age && 'Admission: '+show.age]) {
      if (item) { const p=document.createElement('p');p.textContent=item;li.append(p); }
    }
    $('shows').append(li);
  }
  $('restore').hidden=!isAppleMobile;
  notificationUI();
}
async function loadMatches(prefs) {
  const {shows} = await api('shows',prefs);
  if (!Array.isArray(shows)) throw Error('The show calendar is unavailable. Please try again.');
  return shows;
}
async function load() {
  $('retry').hidden=true; say('problem');say('notice','Loading the artist directory…');
  try {
    const roster=await api('artists');
    if (!Array.isArray(roster.artists) || !roster.artists.length) throw Error('The artist directory is unavailable.');
    artists=roster.artists.filter(a => typeof a.id==='string' && typeof a.name==='string')
      .map(a => ({id:a.id,name:a.name,search:clean(a.name)}))
      .sort((a,b) => a.name.localeCompare(b.name,'en',{numeric:true}));
    try { saved=normalizePrefs(JSON.parse(local.read(prefsKey))); } catch { saved=null; }
    const requested=new URL(location.href).searchParams.get('artist');
    const preselect=artists.find(a => a.id==='/artists/'+requested+'/');
    say('notice');
    if (preselect) {
      editor({...saved,artistIds:[...new Set([...(saved?.artistIds || []),preselect.id])]});
    } else if (saved) {
      try { renderFeed(await loadMatches(saved)); }
      catch(error) { editor(saved);throw error; }
    } else editor(null);
    if (!mustInstall && canPush) void preparePush();
  } catch(error) { say('notice');say('problem',error.message);$('retry').hidden=false; }
}
$('retry').onclick=load;
$('artist').oninput=() => {limit=8;artistResults();};
$('artist').onkeydown=e => {
  if(e.key==='Enter') {e.preventDefault();$('matches').querySelector('input')?.focus();}
};
$('more').onclick=() => {
  const pos=limit;limit+=12;artistResults();$('matches').querySelectorAll('input')[pos]?.focus();
};
$('edit').onclick=() => {say('notice');say('problem');editor(saved,true);};
$('cancel').onclick=async () => {
  try {renderFeed(await loadMatches(saved));say('problem');}
  catch(error){say('problem',error.message);}
};
$('settings').onsubmit=async e => {
  e.preventDefault();say('problem');say('notice');$('save').disabled=true;
  try {
    const prefs=normalizePrefs({artistIds:[...selected],zip:$('zip').value.trim(),radius:Number($('radius').value)});
    if (!prefs) throw Error('Choose at least one artist and a valid U.S. ZIP code.');
    const shows=await loadMatches(prefs);
    if (local.read(enrolledKey)==='yes' && deviceToken()) {
      try { await api('push/preferences',prefs,deviceToken()); }
      catch (error) {
        if (error.status!==404 && error.status!==410) throw error;
        active=false;local.remove(enrolledKey);
        say('notice','Your previous notification subscription expired. Turn on notifications to reconnect.');
      }
    }
    saved=prefs;
    if (!local.write(prefsKey,JSON.stringify(saved))) say('notice','Your device could not save these choices for next time.');
    renderFeed(shows);
  } catch(error){say('problem',error.message);}
  finally {$('save').disabled=false;}
};
$('copy').onclick=async () => {
  const text=copyMark+JSON.stringify(saved);
  try {await navigator.clipboard.writeText(text);say('notice','Choices copied. You can restore them in the Home Screen app.');}
  catch {
    $('copy-fallback').hidden=false;$('copy-fallback').value=text;$('copy-fallback').focus();$('copy-fallback').select();
  }
};
$('restore-form').onsubmit=e => {
  e.preventDefault();
  try {
    const text=$('restore-value').value.trim();
    if(!text.startsWith(copyMark)) throw Error();
    const p=normalizePrefs(JSON.parse(text.slice(copyMark.length)));
    if(!p) throw Error();
    editor(p,true);$('restore').open=false;$('restore-value').value='';say('notice','Choices restored. Tap Show my matches to save.');say('problem');
  } catch {say('problem','Paste the full artist and area choices copied from this pilot.');}
};
function notificationUI(message) {
  $('enable').hidden=true;$('active-actions').hidden=true;$('install').hidden=true;
  if (mustInstall) {
    $('alert-status').textContent='On iPhone, notifications work from the Home Screen app (iOS 16.4 or later).';$('install').hidden=false;
  } else if (!canPush) {
    $('alert-status').textContent='This browser does not offer push notifications. You can still check your matches here.';
  } else if (active) {
    $('alert-status').textContent='Notifications are on for this device.';$('active-actions').hidden=false;
  } else if (Notification.permission==='denied') {
    $('alert-status').textContent='Notifications are blocked. Allow them in your device or browser settings to try again.';
  } else {
    $('alert-status').textContent=message || 'Get notified on this device when a new show matches your choices.';
    $('enable').hidden=false;$('enable').disabled=preparing;
  }
}
async function preparePush() {
  preparing=true;notificationUI();
  try {
    const [reg,key]=await Promise.all([navigator.serviceWorker.register('./sw.js',{scope:'./'}),api('push/key')]);
    await navigator.serviceWorker.ready;
    registration=reg;serverKey=key.publicKey;
    if (!serverKey) throw Error();
    const sub=await reg.pushManager.getSubscription();
    active=Boolean(sub && Notification.permission==='granted' && deviceToken() && local.read(enrolledKey)==='yes');
    if (pendingReceipt && active) void receiptStatus(pendingReceipt);
  } catch { serverKey=null; }
  finally {
    preparing=false;
    notificationUI(serverKey ? undefined : 'Notification setup is temporarily unavailable. Tap below to retry.');
  }
}
function applicationKey(value) {
  const base=value.replaceAll('-','+').replaceAll('_','/');
  return Uint8Array.from(atob(base+'='.repeat((4-base.length%4)%4)),c => c.charCodeAt(0));
}
$('enable').onclick=async () => {
  say('problem');say('notice');
  if (!registration || !serverKey) {await preparePush();return;}
  $('enable').disabled=true;
  try {
    const token=deviceToken(true);
    // WebKit requires a direct user gesture. The key and service worker are ready before this click.
    const sub=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:applicationKey(serverKey)});
    await api('push/subscribe',{subscription:sub.toJSON(),...saved},token);
    if (!local.write(enrolledKey,'yes')) throw Error('Could not remember notification settings on this device.');
    active=true;
  } catch(error) {
    if (error.name==='NotAllowedError' && Notification.permission==='default') say('notice','You can turn on notifications whenever you’re ready.');
    else if (error.name!=='NotAllowedError' || Notification.permission!=='denied') say('problem',error.message || 'This device could not enable notifications.');
  }
  finally {notificationUI();$('enable').disabled=false;}
};
$('disable').onclick=async () => {
  $('disable').disabled=true;$('test').disabled=true;say('problem');
  try {
    await api('push/unsubscribe',{},deviceToken());
    active=false;local.remove(enrolledKey);local.remove(testKey);pendingReceipt=null;
    const sub=await registration.pushManager.getSubscription();
    if (sub) await sub.unsubscribe();
    say('test-status');say('notice','Notifications are off. Your artist choices are saved here.');
  } catch(error) {say('problem',error.message);}
  finally {$('disable').disabled=false;$('test').disabled=false;notificationUI();}
};
async function receiptStatus(id,attempt=0) {
  if (id!==pendingReceipt || !active) return;
  try {
    const result=await api('push/status',{receiptId:id},deviceToken());
    if (id!==pendingReceipt || !active) return;
    if (result.state==='displayed') {
      say('test-status','This device reported displaying the test. Check your notifications to see it.');
      local.remove(testKey);pendingReceipt=null;return;
    }
    if (['failed','expired'].includes(result.state)) {
      say('test-status','Display of this test could not be confirmed. Check device notification settings.');
      local.remove(testKey);pendingReceipt=null;return;
    }
  } catch { /* Preserve a receipt across a network interruption. */ }
  if(attempt<6) setTimeout(() => receiptStatus(id,attempt+1),[1500,2500,4000,7000,12000,18000][attempt]);
  else say('test-status','This device has not reported displaying the test yet. Check its notification settings.');
}
$('test').onclick=async () => {
  $('test').disabled=true;say('problem');
  try {
    const result=await api('push/test',{},deviceToken());
    if(!result.accepted && !result.receiptId) throw Error('The push service did not confirm acceptance of this test.');
    say('test-status',result.accepted ? 'The push service accepted the test. Waiting for the device to report display…' :
      'The push service did not confirm acceptance. Checking whether your device received the test…');
    if (result.receiptId) {pendingReceipt=result.receiptId;local.write(testKey,pendingReceipt);void receiptStatus(pendingReceipt);}
  } catch(error) {
    if(error.status===404 || error.status===410) {
      active=false;local.remove(enrolledKey);local.remove(testKey);pendingReceipt=null;
      const expired=await registration.pushManager.getSubscription();
      if(expired) await expired.unsubscribe().catch(()=>{});
      notificationUI();
    }
    say('problem',error.message);
  }
  finally {$('test').disabled=false;}
};
document.addEventListener('visibilitychange',() => {
  if(document.visibilityState==='visible' && pendingReceipt && active) void receiptStatus(pendingReceipt,6);
});
void load();
