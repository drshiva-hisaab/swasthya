// Keeps Swasthya working without internet. Bump the number when index.html changes.
const C = 'swasthya-1';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'index.html', 'icon.png'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  // Only this app's old caches: other apps can share the same address.
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('swasthya-') && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.pathname.endsWith('.ics')) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok || r.type === 'opaque') { const x = r.clone(); caches.open(C).then(c => c.put(e.request, x)); }
    return r;
  }).catch(async () => (await caches.match(e.request)) || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error())));
});
