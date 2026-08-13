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
  if (requestIsNavigation) {
    respondToNavigation(event);
    return;
  }

  respondToAsset(event);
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

function respondToNavigation(event) {
  const { request } = event;
  const networkResponse = fetch(request).then(prepareNetworkResponse);

  event.respondWith(
    networkResponse
      .then(({ response }) => response)
      .catch(async () => {
        return await caches.match(request) || caches.match("/");
      }),
  );
  event.waitUntil(storePreparedResponse(request, networkResponse));
}

function respondToAsset(event) {
  const { request } = event;
  const assetResponse = findAssetResponse(request);

  event.respondWith(assetResponse.then(({ response }) => response));
  event.waitUntil(storePreparedResponse(request, assetResponse));
}

async function findAssetResponse(request) {
  const cachedResponse = await caches.match(request);
  if (cachedResponse) {
    return { response: cachedResponse, cacheResponse: null };
  }

  return prepareNetworkResponse(await fetch(request));
}

function prepareNetworkResponse(response) {
  return {
    response,
    cacheResponse: response.ok ? response.clone() : null,
  };
}

async function storePreparedResponse(request, responsePromise) {
  try {
    const { cacheResponse } = await responsePromise;
    if (!cacheResponse) {
      return false;
    }

    const cache = await caches.open(CACHE_NAME);
    await cache.put(request, cacheResponse);
    return true;
  } catch {
    // A cache é uma otimização; a resposta de rede deve continuar disponível.
    return false;
  }
}
