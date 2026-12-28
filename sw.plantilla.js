// Guarda la app para que abra sin internet. Los archivos se piden primero a la red, para que una versión nueva se vea enseguida; las imágenes y la letra, no.
var CAJA = "furtado-@@", TODO = [@@LISTA];
self.addEventListener("install", function (ev) { ev.waitUntil(caches.open(CAJA).then(function (c) { return c.addAll(TODO.map(function (u) { return new Request(u, { cache: "reload" }); })); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (ev) { ev.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf("furtado-") === 0 && k !== CAJA; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener("fetch", function (ev) {
  if (ev.request.method !== "GET" || new URL(ev.request.url).origin !== location.origin) return; var fija = /\.(webp|png|woff2|bin)$/.test(ev.request.url);
  // Sin «no-cache», GitHub Pages deja usar hasta diez minutos una copia vieja, y se mezclan archivos de dos versiones.
  function red() { return (fija ? fetch(ev.request) : fetch(ev.request.url, { cache: "no-cache" })).then(function (r) { if (r.ok) { var k = r.clone(); caches.open(CAJA).then(function (c) { c.put(ev.request, k); }); } return r; }); }
  ev.respondWith(fija ? caches.match(ev.request).then(function (r) { return r || red(); }) : red().catch(function () { return caches.match(ev.request, { ignoreSearch: true }).then(function (r) { return r || caches.match("index.html"); }); }));
});
