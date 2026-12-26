// Each app owns its URL prefix, including when several apps share a Pages domain.
const prefix = self.registration.scope;
const key = prefix + 'offline-v1';
const shell = ['./', './TRA_SmartAssist_Demo.html', './icon-180.png', './app.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', event => event.waitUntil(
  caches.open(key).then(cache => cache.addAll(shell)).then(() => self.skipWaiting())
));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(prefix) || request.headers.has('range')) return;
  const page = request.mode === 'navigate';
  const url = new URL(request.url);
  if (!page && !/\.(png|jpe?g|svg|webp|woff2?|js|css|wasm|webmanifest)$/i.test(url.pathname)) return;
  if (url.pathname.includes('/api/')) return;
  event.respondWith((async () => {
    const cache = await caches.open(key);
    const lookup = page ? url.origin + url.pathname : request;
    try {
      const response = await fetch(request);
      if (response.ok && response.type === 'basic' && !response.headers.get('Cache-Control')?.includes('no-store')) {
        try { await cache.put(lookup, response.clone()); } catch {}
      }
      return response;
    } catch {
      return await cache.match(lookup) || await cache.match('./') || Response.error();
    }
  })());
});
