self.addEventListener('install', event => {
  event.waitUntil(
    caches.open('offlineCache').then(cache => {
      return cache.addAll([
        '/',
        '/_next/static/**',
        '/favicon.ico',
        // Add other static assets here
      ]);
    })
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      return response || fetch(event.request);
    })
  );
});