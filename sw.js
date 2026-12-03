/* Service Worker do Brave Isekai RPG — offline-first.
 * Os marcadores de versão e de precache são preenchidos em scripts/build.mjs.
 * Política "automática" (v2.5): a versão nova assume sozinha (skipWaiting) e a página recarrega ao entrar
 * (nunca no meio de uma luta). O save vive no IndexedDB e nunca é tocado aqui. */
const CACHE = 'brave-isekai-v25-20261129';
const PRECACHE = ["/","/assets/app.4SAQ2HKP-v25.js","/assets/app.b824627b-v24.css","/icons/icon-192.png","/icons/icon-512.png","/icons/icon-maskable-512.png","/icons/icon.svg","/index.html","/manifest.webmanifest"];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('brave-isekai-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(req).catch(() => (req.mode === 'navigate' ? caches.match('/index.html') : Response.error()));
    }),
  );
});
