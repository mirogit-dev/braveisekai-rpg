// Troque a versão do cache a cada release para os aparelhos instalados se atualizarem.
const CACHE = 'brave-isekai-v0.6.2';
self.addEventListener('install', (event) => event.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(['/', '/manifest.webmanifest', '/icons/icon.svg']);
  // Pré-carrega JS e CSS do build para abrir offline desde a primeira visita.
  const html = await (await fetch('/', { cache: 'no-store' })).text();
  await cache.addAll([...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1]));
  // Artes para uso offline; uma falha aqui não impede a instalação.
  await Promise.allSettled([
    '/art/IMG_AVATAR_GALLERY_F01.webp',
    '/art/IMG_AVATAR_GALLERY_M01.webp',
    '/art/IMG_AVATAR_GALLERY_N01.webp',
    '/art/IMG_CARD_BACK.webp',
    '/art/IMG_CITY_VERENA.webp',
    '/art/IMG_CLASS_BLESSED.webp',
    '/art/IMG_CLASS_MAGICAL.webp',
    '/art/IMG_CLASS_PHYSICAL.webp',
    '/art/IMG_CLASS_RENEGADE.webp',
    '/art/IMG_MONSTER_COELHO_CHIFRUDO.webp',
    '/art/IMG_MONSTER_LOBO_CINZENTO.webp',
    '/art/IMG_MONSTER_SLIME_AZUL.webp',
  ].map((url) => cache.add(url)));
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
