// Service worker – chạy ngoại tuyến sau lần mở đầu tiên có mạng.
const VERSION = '20261213-0517';
const CACHE = 'decuong-' + VERSION;
const CORE = ["./", "index.html", "mon.html", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "assets/k6-image1.jpg", "assets/k6-image2.jpg", "assets/k7-image1.jpg", "assets/k7-image2.jpg", "assets/k7-image3.jpg", "assets/k7-image5.jpg", "assets/k7-image6.jpg", "assets/k7-image7.jpg", "assets/k7-image8.jpg", "assets/k7-image9.jpg", "assets/k9-image1.jpg", "assets/k9-image10.jpg", "assets/k9-image11.jpg", "assets/k9-image12.jpg", "assets/k9-image13.jpg", "assets/k9-image14.jpg", "assets/k9-khucxa.jpg", "assets/k9-image15.jpg", "assets/k9-image16.jpg", "assets/k9-image17.jpg", "assets/k9-image2.jpg", "assets/k9-image3.jpg", "assets/k9-image4.jpg", "assets/k9-image5.jpg", "assets/k9-image6.jpg", "assets/k9-image7.jpg", "assets/k9-image8.jpg", "assets/k9-image9.jpg", "assets/sd6_fig0.png", "trochoi.html", "assets/g-anh6-13.jpg", "assets/g-anh6-14.jpg", "assets/g-anh7-31.jpg", "assets/g-anh7-32.jpg", "assets/g-anh8-18.jpg", "assets/g-anh9-44.jpg", "assets/g-anh9-45.jpg", "assets/g-anh9-46.jpg", "assets/g-anh9-48.jpg", "assets/g-toan6-10.jpg", "assets/g-toan6-15.jpg", "assets/g-toan6-m11.jpg", "assets/g-toan6-m12.jpg", "assets/g-toan7-20.jpg", "assets/g-toan8-5.jpg", "assets/g-toan9-22.jpg", "assets/g-toan9-m12.jpg", "assets/g-toan9-m7.jpg", "assets/g-toan9-m9.jpg", "gate.js"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('decuong-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.mode === 'navigate' || url.pathname.endsWith('/index.html') || url.pathname.endsWith('/mon.html') || url.pathname.endsWith('/trochoi.html')) {
    // trang chính: ưu tiên bản mới từ mạng, mất mạng thì dùng bản đã lưu
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return r; })
      .catch(() => caches.match(req).then(m => m || caches.match('index.html'))));
  } else {
    e.respondWith(caches.match(req).then(m => m || fetch(req).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return r; })));
  }
});
