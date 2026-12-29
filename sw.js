// The saved copy opens at once. The latest file is fetched behind it, and the app reloads if the page changed.
const CACHE = 'legal-attendance-2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((l) => Promise.all(l.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = u.origin + u.pathname;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), old = await c.match(key), was = old && old.clone();
    const net = fetch(u.href, { cache: 'no-cache' }).then(async (r) => {
      if (!r.ok) return r;
      const copy = r.clone();
      if (was && /(\/|\.html|config\.js)$/.test(u.pathname) && (await was.text()) !== (await r.clone().text())) {
        await c.put(key, copy);
        (await self.clients.matchAll({ type: 'window' })).forEach((w) => w.postMessage('new'));
      } else await c.put(key, copy);
      return r;
    });
    if (old) { e.waitUntil(net.catch(() => {})); return old; }
    return net;
  })());
});
