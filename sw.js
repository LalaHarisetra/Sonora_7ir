/* SONORA 11 — Mise à jour complète · cache v2 */
const PREFIX = 'sonora9:' + self.registration.scope + ':';
const CACHE = PREFIX + 'bessel-v11-1';
const CORE = ['./','./index.html','./pwa.js','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png'];
const INDEX = new URL('./index.html', self.registration.scope).href;
const CORE_URLS = new Set(CORE.map(p => new URL(p, self.registration.scope).href));
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(CORE.map(p => new Request(new URL(p, self.registration.scope), {cache:'reload'})));
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key === CACHE) continue;
      if (key.startsWith(PREFIX)) { await caches.delete(key); continue; }
      if (/^sonora[89]-/.test(key)) {
        const old = await caches.open(key);
        const entries = await old.keys();
        if (entries.length && entries.every(r => r.url.startsWith(self.registration.scope)) && entries.some(r => r.url === INDEX)) await caches.delete(key);
      }
    }
    await self.clients.claim();
  })());
});
self.addEventListener('message', event => { if (event.data === 'SKIP_WAITING') event.waitUntil(self.skipWaiting()); });
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  if (request.mode === 'navigate') {
    const url = new URL(request.url);
    const root = new URL('./', self.registration.scope);
    if (url.pathname !== root.pathname && url.pathname !== new URL(INDEX).pathname) return;
    // Serve a coherent installed release, including when offline.
    event.respondWith(caches.open(CACHE).then(cache => cache.match(INDEX)).then(response => response || fetch(request)));
  } else if (CORE_URLS.has(request.url)) {
    event.respondWith(caches.open(CACHE).then(cache => cache.match(request)).then(response => response || fetch(request)));
  }
});
