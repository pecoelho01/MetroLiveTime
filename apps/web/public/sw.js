const CACHE_NAME = "metro-live-time-next-v1";
const APP_SHELL = [
  "/",
  "/assets/favicon.svg",
  "/manifest.webmanifest",
];
const NOTIFICATION_ICON = "/assets/favicon.svg";
const NOTIFICATION_LINES = new Set(["Azul", "Amarela", "Verde", "Vermelha"]);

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

self.addEventListener("push", (event) => {
  const payload = parsePushPayload(event.data);
  if (!payload) {
    return;
  }

  event.waitUntil(self.registration.showNotification(payload.title, {
    body: payload.body,
    icon: NOTIFICATION_ICON,
    tag: notificationTag(payload.network, payload.line),
    data: {
      url: payload.url,
      network: payload.network,
      line: payload.line,
      event: payload.event,
    },
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = safeNotificationUrl(event.notification.data?.url);
  if (!targetUrl) {
    return;
  }

  event.waitUntil(openNotificationTarget(targetUrl));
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

function parsePushPayload(pushData) {
  if (!pushData) return null;

  let payload;
  try {
    payload = pushData.json();
  } catch {
    return null;
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return null;
  }

  const expectedKeys = ["title", "body", "icon", "network", "line", "event", "tag", "url"];
  if (Object.keys(payload).some((key) => !expectedKeys.includes(key))) {
    return null;
  }

  const expectedTag = notificationTag(payload.network, payload.line);
  const expectedUrl = payload.network === "lisboa" ? "/lisboa/linhas" : "";
  if (
    typeof payload.title !== "string"
    || !payload.title.trim()
    || payload.title.length > 120
    || typeof payload.body !== "string"
    || !payload.body.trim()
    || payload.body.length > 400
    || payload.icon !== NOTIFICATION_ICON
    || payload.network !== "lisboa"
    || !NOTIFICATION_LINES.has(payload.line)
    || !["problem_started", "problem_resolved"].includes(payload.event)
    || payload.tag !== expectedTag
    || payload.url !== expectedUrl
  ) {
    return null;
  }

  return payload;
}

function notificationTag(network, line) {
  return `metrolivetime:${network}:${line}`;
}

function safeNotificationUrl(candidateUrl) {
  if (typeof candidateUrl !== "string") return null;

  let targetUrl;
  try {
    targetUrl = new URL(candidateUrl, self.location.origin);
  } catch {
    return null;
  }
  if (
    targetUrl.origin !== self.location.origin
    || targetUrl.pathname !== "/lisboa/linhas"
    || targetUrl.search
    || targetUrl.hash
  ) {
    return null;
  }
  return targetUrl.href;
}

async function openNotificationTarget(targetUrl) {
  const windowClients = await self.clients.matchAll({
    type: "window",
    includeUncontrolled: true,
  });
  const existingClient = windowClients.find((client) => {
    try {
      return new URL(client.url).origin === self.location.origin;
    } catch {
      return false;
    }
  });

  if (existingClient) {
    if (typeof existingClient.navigate === "function") {
      await existingClient.navigate(targetUrl);
    }
    return existingClient.focus();
  }

  return self.clients.openWindow(targetUrl);
}
