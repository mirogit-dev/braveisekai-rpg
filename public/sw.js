// Troque a versão do cache a cada release para os aparelhos instalados se atualizarem.
const CACHE = 'brave-isekai-v0.6.0';
self.addEventListener('install', (event) => event.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(['/', '/manifest.webmanifest', '/icons/icon.svg']);
  // Pré-carrega JS e CSS do build para abrir offline desde a primeira visita.
  const html = await (await fetch('/', { cache: 'no-store' })).text();
  await cache.addAll([...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1]));
  await self.skipWaiting();
})()));
self.addEventListener('activate', (event) => event.waitUntil((async () => {
  for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== location.origin) return;
  event.respondWith((async () => {
    try {
      const response = await fetch(event.request);
      if (response.ok) (await caches.open(CACHE)).put(event.request, response.clone());
      return response;
    } catch {
      return (await caches.match(event.request)) || (event.request.mode === 'navigate' ? caches.match('/') : Response.error());
    }
  })());
});
