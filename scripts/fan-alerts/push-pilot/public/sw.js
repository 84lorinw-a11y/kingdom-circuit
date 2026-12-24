'use strict';

const home = new URL('./', self.registration.scope);
function notificationUrl(value) {
  try {
    const candidate = new URL(value || './', home);
    if (candidate.origin === home.origin && candidate.pathname === home.pathname) return home.href;
    if (candidate.origin === 'https://kingdomcircuit.com' && /^\/event\/[a-z0-9-]+\/$/.test(candidate.pathname)) return candidate.origin + candidate.pathname;
  } catch {}
  return home.href;
}

self.addEventListener('push', event => {
  event.waitUntil((async () => {
    let message = {};
    try { message = event.data?.json() || {}; } catch {}
    await self.registration.showNotification(message.title || 'Kingdom Circuit', {
      body: message.body || 'Open My Shows to check your nearby concerts.',
      tag: message.tag || undefined,
      icon: new URL('./icon-192.png', home).href,
      data: {url: notificationUrl(message.url)}
    });
    if (typeof message.receiptToken === 'string' && message.receiptToken.length <= 512) {
      await fetch(new URL('/api/push/receipt', home), {
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({receiptToken:message.receiptToken}), credentials:'omit', redirect:'error'
      }).catch(() => {});
    }
  })());
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = notificationUrl(event.notification.data?.url);
  event.waitUntil((async () => {
    for (const client of await clients.matchAll({type:'window',includeUncontrolled:true})) {
      if (client.url === target) return client.focus();
    }
    return clients.openWindow(target);
  })());
});
