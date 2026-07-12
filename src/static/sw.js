const CACHE_NAME = "metro-live-time-{{BUILD_ID}}";
const APP_SHELL = [
  "/",
  "/index.html",
  "/js/pages/network-choice.js?v={{BUILD_ID}}",
  "/assets/favicon.svg",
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
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    }),
  );
});
