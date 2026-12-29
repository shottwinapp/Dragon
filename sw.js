// Önce ağ, olmazsa önbellek: güncellemeler hemen gelir, oyun internetsiz de açılır.
const CACHE = 'dragon-1';
const FILES = ['./', 'index.html', 'lang.js?v=1', 'menu.js?v=1', 'demo.js?v=1', 'art.js?v=1', 'beasts.js?v=1', 'back.js?v=1', 'paint.js?v=1', 'cast.js?v=1', 'couples.js?v=1', 'intro.js?v=1', 'climb.js?v=1', 'finale.js?v=1', 'map.js?v=1', 'stage1.js?v=1', 'stage2.js?v=1', 'stage3.js?v=1', 'stage4.js?v=1', 'films.js?v=1', 'stage5.js?v=1', 'stage6.js?v=1', 'stage7.js?v=1', 'stage8.js?v=1', 'stage9.js?v=1', 'stage10.js?v=1', 'sounds.js?v=1', 'story.js?v=1', 'music.js?v=1', 'arena.js?v=1', 'game.js?v=1', 'paylas.js?v=1', 'install.js?v=1', 'oyuncu.js?v=1', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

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
