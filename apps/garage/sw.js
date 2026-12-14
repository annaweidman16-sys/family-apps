// Joe's Garage: offline support.
// Bump VERSION on every change so installed copies pick up the update.
const VERSION = 'garage-v10';
const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'kbb.json',
  'fonts/inter-400.woff2',
  'fonts/inter-500.woff2',
  'fonts/inter-600.woff2',
  'fonts/inter-700.woff2',
  'fonts/inter-800.woff2',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
  'cars/sedan.webp',
  'cars/suv.webp',
  'cars/murano.webp',
  'cars/g37.webp'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('garage-') && k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;

  // The app page: try the network first so updates arrive, fall back to the saved copy offline.
  if (req.mode === 'navigate') {
    e.respondWith(
      // no-cache: always ask GitHub for the newest page (its 10-minute browser cache otherwise hides updates)
      fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' })
        .then(res => {
          const copy = res.clone();
          caches.open(VERSION).then(c => c.put('index.html', copy));
          return res;
        })
        .catch(() => caches.match('index.html'))
    );
    return;
  }

  // Car values file: newest from the network, saved copy offline.
  if (new URL(req.url).pathname.endsWith('/kbb.json')) {
    e.respondWith(
      fetch(req.url, { cache: 'no-cache' })
        .then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return res; })
        .catch(() => caches.match(req))
    );
    return;
  }

  // Fonts and icons: saved copy first.
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
