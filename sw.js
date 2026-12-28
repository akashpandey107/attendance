// Always try the internet first for the latest file; use the saved copy when offline.
const CACHE = 'legal-attendance';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = u.origin + u.pathname;
  e.respondWith(
    fetch(e.request).then((r) => {
      if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then((x) => x.put(key, c))); }
      return r;
    }).catch(() => caches.match(key).then((r) => r || Response.error()))
  );
});
