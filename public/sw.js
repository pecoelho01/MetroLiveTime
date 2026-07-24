const CACHE_NAME = "metro-live-time-next-v1";
const APP_SHELL = [
  "/",
  "/assets/favicon.svg",
  "/manifest.webmanifest",
];

self.addEventListener("install", (event) => {
  event.waitUntil(cacheAppShell());
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(deleteOldCaches());
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  const requestIsCacheable = (
    request.method === "GET"
    && !url.pathname.startsWith("/api/")
  );

  if (!requestIsCacheable) {
    return;
  }

  const requestIsNavigation = (
    request.mode === "navigate"
    || request.destination === "document"
  );
  const response = requestIsNavigation
    ? respondToNavigation(request)
    : respondToAsset(request);

  event.respondWith(response);
});

async function cacheAppShell() {
  const cache = await caches.open(CACHE_NAME);
  await Promise.allSettled(
    APP_SHELL.map((path) => cache.add(path)),
  );
}

async function deleteOldCaches() {
  const cacheNames = await caches.keys();
  const oldCacheNames = cacheNames.filter(
    (cacheName) => cacheName !== CACHE_NAME,
  );

  await Promise.all(
    oldCacheNames.map((cacheName) => caches.delete(cacheName)),
  );
}

async function respondToNavigation(request) {
  try {
    const response = await fetch(request);
    await storeResponse(request, response);
    return response;
  } catch {
    return await caches.match(request) || caches.match("/");
  }
}

async function respondToAsset(request) {
  const cachedResponse = await caches.match(request);
  if (cachedResponse) {
    return cachedResponse;
  }

  const response = await fetch(request);
  if (response.ok) {
    await storeResponse(request, response);
  }
  return response;
}

async function storeResponse(request, response) {
  const cache = await caches.open(CACHE_NAME);
  await cache.put(request, response.clone());
}
