// Önce ağ, olmazsa önbellek: güncellemeler hemen gelir, oyun internetsiz de açılır.
const CACHE = 'dragon-2';
const FILES = ['./', 'index.html', 'lang.js?v=2', 'menu.js?v=2', 'demo.js?v=2', 'art.js?v=2', 'beasts.js?v=2', 'back.js?v=2', 'paint.js?v=2', 'cast.js?v=2', 'couples.js?v=2', 'intro.js?v=2', 'climb.js?v=2', 'finale.js?v=2', 'map.js?v=2', 'stage1.js?v=2', 'stage2.js?v=2', 'stage3.js?v=2', 'stage4.js?v=2', 'films.js?v=2', 'stage5.js?v=2', 'stage6.js?v=2', 'stage7.js?v=2', 'stage8.js?v=2', 'stage9.js?v=2', 'stage10.js?v=2', 'sounds.js?v=2', 'story.js?v=2', 'music.js?v=2', 'arena.js?v=2', 'game.js?v=2', 'paylas.js?v=2', 'install.js?v=2', 'oyuncu.js?v=2', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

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
