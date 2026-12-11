'use strict';

const CACHE = 'cryptoguard-shell-v2';
const SHELL = [
  './',
  './index.html',
  './results.html',
  './software.html',
  './download.html',
  './privacy.html',
  './privacy-public.html',
  './legal.html',
  './terms.html',
  './mirror.html',
  './threat-weather.html',
  './404.html',
  './styles.css',
  './app.js',
  './results.js',
  './mirror.js',
  './destination-check.js',
  './threat-weather.js',
  './privacy-nav.js',
  './schema.js',
  './install.js',
  './search-index.json',
  './site.webmanifest',
  './logo.svg',
  './favicon.svg',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './og-image.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim())
  );
});

function offlinePage(req) {
  return caches.match(req).then((hit) => {
    if (hit) return hit;
    const file = new URL(req.url).pathname.split('/').pop() || 'index.html';
    return caches.match('./' + file).then((page) => page || caches.match('./index.html'));
  });
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then((res) => {
        if (res && res.ok && url.search === '') {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => offlinePage(req))
    );
    return;
  }

  event.respondWith(
    fetch(req).then((res) => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(req))
  );
});
