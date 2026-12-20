const CACHE = "nexus-hibrido-v1";
const ASSETS = ["./", "./index.html", "./manifest.json"];

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)));
});

self.addEventListener("fetch", (e) => {
  if (e.request.url.includes("/.netlify/functions/")) return;
  e.respondWith(caches.match(e.request).then((res) => res || fetch(e.request)));
});
