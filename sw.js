// Offline support for The Dusty Study.
// The game files are cached on first visit. Every later visit is served from the cache instantly
// while a fresh copy is fetched in the background, so an update shows up on the next launch.
// Bump VERSION when the list of files changes.
const VERSION = 'dusty-study-v14';
const FILES = ['./', './index.html', './manifest.webmanifest', './css/style.css',
  './js/core.js', './js/webs.js', './js/state.js', './js/physics.js', './js/audio.js', './js/sky.js',
  './js/room.js', './js/conservatory.js', './js/library.js', './js/attic.js', './js/observatory.js', './js/premium.js', './js/seasonal.js', './js/holidays.js', './js/spiders.js', './js/finish.js', './js/life.js', './js/tools.js', './js/render.js', './js/ui.js', './js/astro.js', './js/instruments.js', './js/books.js', './js/curios.js', './js/sleep.js', './js/letters-data.js', './js/letters.js', './js/main.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png', './icons/favicon-32.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (url.origin !== location.origin && !isFont) return;
  e.respondWith(caches.open(VERSION).then(async cache => {
    const cached = await cache.match(req, { ignoreSearch: true });
    const fresh = fetch(req).then(res => {
      if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
      return res;
    }).catch(() => cached);
    if (cached) { e.waitUntil(fresh); return cached; }
    return fresh;
  }));
});
