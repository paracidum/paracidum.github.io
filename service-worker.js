const CACHE_NAME = 'fistaszjo-static-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(self.clients.claim());
});
self.addEventListener('fetch', e => {
  const req = e.request;
  // cache images with cache-first
  if (req.destination === 'image') {
    e.respondWith(caches.open('fistaszjo-imgs').then(async cache => {
      const cached = await cache.match(req);
      if (cached) return cached;
      try {
        const res = await fetch(req);
        cache.put(req, res.clone());
        return res;
      } catch (err) {
        return caches.match('/icons/icon-192.png');
      }
    }));
    return;
  }
  // fallback to network, then cache
  e.respondWith(fetch(req).catch(() => caches.match(req).then(r => r || caches.match('/index.html'))));
});
