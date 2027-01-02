const CACHE_NAME = 'prayer-clock-shell-v3';
const SHELL_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg',
  './pwa-192x192.png',
  './pwa-512x512.png',
  './pwa-maskable-512x512.png',
  './apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('prayer-clock-shell-') && k !== CACHE_NAME)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  // Never cache API endpoints, reporting routes, GPS/coordinate API requests, or cross-origin media
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.includes('/api/reports') ||
    url.pathname.includes('/api/health') ||
    url.hostname === 'api.aladhan.com' ||
    url.hostname === 'quranenc.com' ||
    url.hostname === 'd.quranenc.com' ||
    url.hostname === 'hadeethenc.com' ||
    url.hostname === 'api.islamhouse.com' ||
    url.searchParams.has('latitude') ||
    url.searchParams.has('longitude')
  ) {
    return;
  }

  // Same-origin static assets only: stale-while-revalidate with fallback
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response && response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return response;
        })
        .catch(() => cached || caches.match('./index.html'));

      return cached || networkFetch;
    })
  );
});
