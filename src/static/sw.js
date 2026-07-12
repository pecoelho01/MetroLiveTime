const CACHE_NAME = "metro-live-time-{{BUILD_ID}}";
const APP_SHELL = [
  "/",
  "/index.html",
  "/pages/home.html",
  "/pages/journey.html",
  "/pages/lines.html",
  "/pages/map.html",
  "/pages/about.html",
  "/css/foundation.css?v={{BUILD_ID}}",
  "/css/components.css?v={{BUILD_ID}}",
  "/css/journey.css?v={{BUILD_ID}}",
  "/css/map.css?v={{BUILD_ID}}",
  "/css/content.css?v={{BUILD_ID}}",
  "/css/responsive.css?v={{BUILD_ID}}",
  "/css/refinements.css?v={{BUILD_ID}}",
  "/js/data/lisbon.js?v={{BUILD_ID}}",
  "/js/data/journey.js?v={{BUILD_ID}}",
  "/js/data/copy.js?v={{BUILD_ID}}",
  "/js/core/networks.js?v={{BUILD_ID}}",
  "/js/core/runtime.js?v={{BUILD_ID}}",
  "/js/core/dom.js?v={{BUILD_ID}}",
  "/js/core/state.js?v={{BUILD_ID}}",
  "/js/core/app.js?v={{BUILD_ID}}",
  "/js/features/departures.js?v={{BUILD_ID}}",
  "/js/features/journey.js?v={{BUILD_ID}}",
  "/js/features/map.js?v={{BUILD_ID}}",
  "/js/features/status.js?v={{BUILD_ID}}",
  "/js/pages/app.js?v={{BUILD_ID}}",
  "/js/pages/network-choice.js?v={{BUILD_ID}}",
  "/analytics.js",
  "/porto-data.js",
  "/assets/favicon.svg",
  "/assets/elevator.svg",
  "/manifest.webmanifest",
];

function pageFileForRoute(pathname) {
  const [, network, section] = pathname.split("/");
  if (!["lisboa", "porto"].includes(network)) return "/index.html";
  if (!section || section === "estacoes" || section === "stations") return "/pages/home.html";

  return {
    viagem: "/pages/journey.html",
    journey: "/pages/journey.html",
    linhas: "/pages/lines.html",
    lines: "/pages/lines.html",
    mapa: "/pages/map.html",
    map: "/pages/map.html",
    sobre: "/pages/about.html",
    about: "/pages/about.html",
  }[section] || "/pages/home.html";
}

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
      }).catch(() => caches.match(request).then((cached) => cached || caches.match(pageFileForRoute(url.pathname)))),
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
