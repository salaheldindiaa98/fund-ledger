const CACHE_NAME = "fund-ledger-v2";
const ASSETS = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", function(event){
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache){ return cache.addAll(ASSETS); })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function(event){
  event.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k !== CACHE_NAME; }).map(function(k){ return caches.delete(k); }));
    })
  );
  self.clients.claim();
});

// Network-first: always try to fetch the latest version first.
// Only fall back to the cached copy if the network is unavailable (offline).
self.addEventListener("fetch", function(event){
  event.respondWith(
    fetch(event.request).then(function(resp){
      var respClone = resp.clone();
      caches.open(CACHE_NAME).then(function(cache){ cache.put(event.request, respClone); });
      return resp;
    }).catch(function(){
      return caches.match(event.request);
    })
  );
});
