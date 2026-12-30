// Keeps the whole app on the phone, so it also works without internet. A new version is fetched in the
// background and used the next time the app opens.
var CACHE = 'italiano-33-mya6z0nv';
var FILES = ['./', 'index.html', 'start.js', 'italiano.css', 'italiano.js', 'data.json', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png',
  'fonts/figtree-regular.ttf', 'fonts/figtree-semibold.ttf', 'fonts/figtree-bold.ttf'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(FILES.map(function (f) { return fetch(f, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(f); return c.put(f, r); }); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (x) { return x.indexOf('italiano-') === 0 && x !== CACHE; }).map(function (x) { return caches.delete(x); }));
  }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(e.request, { ignoreSearch: true }).then(function (hit) {
      return hit || fetch(e.request).then(function (r) { if (r.ok) c.put(e.request, r.clone()); return r; });
    });
  }));
});
