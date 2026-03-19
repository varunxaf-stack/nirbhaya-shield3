// Service Worker for PWA functionality
const CACHE_NAME = 'smart-women-safety-v1';
const urlsToCache = [
  '/',
  '/css/main.css',
  '/js/app.js',
  '/js/voice-detection.js',
  '/js/dashboard.js',
  '/js/contacts.js',
  '/js/settings.js',
  '/js/history.js',
  '/manifest.json'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('✓ Service Worker caching files');
        return cache.addAll(urlsToCache).catch(err => {
          console.warn('Some files could not be cached:', err);
        });
      })
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  // For API calls, use network-first strategy
  if (event.request.url.includes('/api/')) {
    event.respondWith(
      fetch(event.request)
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // For other resources, use cache-first strategy
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        if (response) {
          return response;
        }
        return fetch(event.request)
          .then(response => {
            if (!response || response.status !== 200 || response.type === 'basic') {
              return response;
            }
            const responseToCache = response.clone();
            caches.open(CACHE_NAME)
              .then(cache => {
                cache.put(event.request, responseToCache);
              });
            return response;
          });
      })
      .catch(() => {
        // Return offline page if needed
      })
  );
});

// Background sync for SOS when offline
self.addEventListener('sync', event => {
  if (event.tag === 'sos-sync') {
    event.waitUntil(
      fetch('/api/sos/trigger', { method: 'POST' })
        .then(response => console.log('✓ SOS synced from background'))
        .catch(err => console.error('SOS sync failed:', err))
    );
  }
});
