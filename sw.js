// تسبحة كيهك — يخلّي البرنامج يشتغل من غير نت
const V = 'kiahk-v10';
const CORE = ['./', './index.html', './data.json', './books.json', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './fonts/coptic.woff2', './fonts/coptic-latin.woff2', './fonts/amiri-400.woff2', './fonts/amiri-700.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // الصفحة والنصوص: من النت الأول عشان التحديثات توصل، ولو مفيش نت من النسخة المحفوظة
  if (req.mode === 'navigate' || (url.origin === location.origin && /\.(html|json)$/.test(url.pathname))) {
    const key = req.mode === 'navigate' ? './index.html' : req;
    e.respondWith(
      fetch(req).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put(key, cp)); return res; })
        .catch(() => caches.match(key).then(r => r || caches.match('./')))
    );
    return;
  }
  // الخطوط والأيقونات: من المحفوظ، ولو مش موجودة تتحمّل وتتحفظ
  if (url.origin === location.origin) {
    e.respondWith(
      caches.match(req).then(hit => hit || fetch(req).then(res => {
        if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(req, cp)); }
        return res;
      }))
    );
  }
});
