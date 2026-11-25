---
permalink: '/:path/swconf.js'
---
/* Chirpy's service worker (/sw.min.js, shipped by the theme gem) imports this file. The site no longer
   uses a service worker, so this config turns the installed worker into a kill switch: it activates at
   once, deletes Chirpy's caches, unregisters itself and reloads open tabs from the network. */
const swconf = { purge: true, interceptor: { paths: [], urlPrefixes: [] } };

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) { return Promise.all(keys.filter(function (k) { return k.indexOf('chirpy-') === 0; }).map(function (k) { return caches.delete(k); })); })
      .then(function () { return self.registration.unregister(); })
      .then(function () { return self.clients.matchAll({ type: 'window' }); })
      .then(function (clients) { clients.forEach(function (c) { c.navigate(c.url); }); })
  );
});
