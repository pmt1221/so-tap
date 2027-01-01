// Giữ app trong máy để mở được khi không có mạng. Dữ liệu tập không nằm ở đây.
const CACHE = 'so-tap-5';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('so-tap-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.url.includes('giao-an.json')) return; // luôn lấy bản mới nhất
  e.respondWith(caches.open(CACHE).then(async c => {
    const key = r.mode === 'navigate' ? './index.html' : r;
    const old = await c.match(key);
    const net = fetch(r.url, {cache: 'no-cache'}).then(x => { if (x.ok) c.put(key, x.clone()); return x; });
    if (old) { e.waitUntil(net.catch(() => {})); return old; }
    return net;
  }));
});
