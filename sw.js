// Önce ağ, olmazsa önbellek: güncellemeler hemen gelir, oyun internetsiz de açılır.
const CACHE = 'dragon-3';
const FILES = ['./', 'index.html', 'lang.js?v=3', 'menu.js?v=3', 'demo.js?v=3', 'art.js?v=3', 'beasts.js?v=3', 'back.js?v=3', 'paint.js?v=3', 'cast.js?v=3', 'couples.js?v=3', 'intro.js?v=3', 'climb.js?v=3', 'finale.js?v=3', 'map.js?v=3', 'stage1.js?v=3', 'stage2.js?v=3', 'stage3.js?v=3', 'stage4.js?v=3', 'films.js?v=3', 'stage5.js?v=3', 'stage6.js?v=3', 'stage7.js?v=3', 'stage8.js?v=3', 'stage9.js?v=3', 'stage10.js?v=3', 'sounds.js?v=3', 'story.js?v=3', 'music.js?v=3', 'arena.js?v=3', 'game.js?v=3', 'paylas.js?v=3', 'install.js?v=3', 'oyuncu.js?v=3', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('dragon-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error()))
  );
});
