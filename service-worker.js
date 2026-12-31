/* my hidup gweh - Service Worker v2.22 */
const CACHE_NAME = 'my-hidup-gweh-v2.22';
const PRECACHE_URLS = [
  './',
  './index.html',
  './styles.css',
  './manifest.json',
  './favicon.svg',
  './js/ui.js',
  './js/store.js',
  './js/tasks.js',
  './js/money.js',
  './js/habits.js',
  './js/mood.js',
  './js/goals.js',
  './js/wrapped.js',
  './js/review.js',
  './js/settings.js',
  './js/overview.js',
  './js/activities-catalog.js',
  './js/activities.js',
  './js/search.js',
  './js/report.js',
  './js/vision-db.js',
  './js/vision-generator.js',
  './js/vision.js',
  './js/app.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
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

  const isAsset = req.mode === 'navigate' ||
    /\.(html|css|js|json|svg)$/i.test(url.pathname) ||
    url.pathname.endsWith('/');

  if (isAsset) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match(req).then((cached) => {
          if (cached) return cached;
          if (req.mode === 'navigate') {
            return caches.match('./index.html').then((html) => html || offlineResponse());
          }
          return offlineResponse();
        }))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => cached || fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
      return res;
    }))
  );
});

function offlineResponse() {
  return new Response(
    '<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Offline</title></head><body style="font-family:system-ui,sans-serif;padding:2rem;text-align:center"><h1>Sedang offline</h1><p>Halaman ini belum tersimpan di perangkat. Perubahan datamu tetap aman di perangkat ini.</p></body></html>',
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  );
}


