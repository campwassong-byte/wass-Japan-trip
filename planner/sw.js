// App-shell cache: the planner works offline (your data lives in localStorage);
// map tiles still need a connection.
const CACHE = "japan-trip-v1";
const SHELL = [
  "./",
  "index.html",
  "trip.json",
  "places-db.json",
  "manifest.webmanifest",
  "icon-192.png",
  "icon-512.png",
  "apple-touch-icon.png",
  "../dist/jpmap.js",
  "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css",
  "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
// Network-first for the shell (so updates arrive), cache fallback offline.
// Map tiles and everything else go straight to the network.
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (url.hostname.includes("arcgisonline")) return; // tiles: network only
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok && e.request.method === "GET") {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
