const CACHE_NAME = "metro-live-time-v85";
const APP_SHELL = [
  "/",
  "/index.html",
  "/widget.html",
  "/css/base.css?v=85",
  "/css/refinements.css?v=85",
  "/js/app/config.js?v=85",
  "/js/app/core.js?v=85",
  "/js/app/map.js?v=85",
  "/js/app/journey.js?v=85",
  "/js/app/departures.js?v=85",
  "/js/app/status.js?v=85",
  "/js/app/events.js?v=85",
  "/widget.js",
  "/analytics.js",
  "/porto-data.js",
  "/favicon.svg",
  "/elevator.svg",
  "/manifest.webmanifest",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)),
    )),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== "GET" || url.pathname.startsWith("/api/")) return;

  if (request.mode === "navigate" || request.destination === "document") {
    event.respondWith(
      fetch(request).then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        return response;
      }).catch(() => caches.match(request).then((cached) => cached || caches.match("/index.html"))),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      return cached || fetch(request).then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        return response;
      });
    }),
  );
});
