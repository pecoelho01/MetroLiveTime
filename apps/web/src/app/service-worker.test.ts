import { readFileSync } from "node:fs";
import vm from "node:vm";
import { describe, expect, it, vi } from "vitest";

interface ServiceWorkerResponse {
  ok: boolean;
  clone: () => unknown;
}

interface FetchEventStub {
  request: {
    destination: string;
    method: string;
    mode: string;
    url: string;
  };
  respondWith: (response: Promise<ServiceWorkerResponse>) => void;
  waitUntil: (work: Promise<unknown>) => void;
}

type FetchHandler = (event: FetchEventStub) => void;
type PushHandler = (event: {
  data?: { json: () => unknown };
  waitUntil: (work: Promise<unknown>) => void;
}) => void;
type NotificationClickHandler = (event: {
  notification: { close: () => void; data?: Record<string, unknown> };
  waitUntil: (work: Promise<unknown>) => void;
}) => void;
type CacheMatch = (
  request: FetchEventStub["request"] | string,
) => Promise<ServiceWorkerResponse | undefined>;

const serviceWorkerSource = readFileSync(
  new URL("../../public/sw.js", import.meta.url),
  "utf8",
);

describe("service worker", () => {
  it.each([
    { mode: "navigate", destination: "document" },
    { mode: "same-origin", destination: "style" },
  ])(
    "não bloqueia $destination enquanto escreve na cache",
    async ({ mode, destination }) => {
      const cacheWrite = createDeferredPromise();
      const networkResponse: ServiceWorkerResponse = {
        ok: true,
        clone: vi.fn(() => ({ body: "cached" })),
      };
      const { fetchHandler, cachePut } = loadServiceWorker({
        cacheWrite: cacheWrite.promise,
        networkResponse,
      });
      const responsePromises: Array<Promise<ServiceWorkerResponse>> = [];
      const lifetimePromises: Array<Promise<unknown>> = [];
      const request = {
        destination,
        method: "GET",
        mode,
        url: `https://metro-live-time.test/${destination}`,
      };

      fetchHandler({
        request,
        respondWith: (response) => responsePromises.push(response),
        waitUntil: (work) => lifetimePromises.push(work),
      });

      const response = await responsePromises[0];

      expect(response).toBe(networkResponse);
      expect(lifetimePromises).toHaveLength(1);
      await vi.waitFor(() => expect(cachePut).toHaveBeenCalledOnce());

      cacheWrite.resolve();
      await lifetimePromises[0];
    },
  );

  it("usa a navegação pedida em cache quando a rede falha", async () => {
    const request = createNavigationRequest("/lisboa/estacoes/alameda");
    const cachedResponse: ServiceWorkerResponse = {
      ok: true,
      clone: vi.fn(),
    };
    const cacheMatch = vi.fn<CacheMatch>(async (cacheRequest) => {
      return cacheRequest === request ? cachedResponse : undefined;
    });
    const { fetchHandler } = loadServiceWorker({
      cacheMatch,
      networkError: new Error("Rede indisponível"),
    });
    const responsePromises: Array<Promise<ServiceWorkerResponse>> = [];
    const lifetimePromises: Array<Promise<unknown>> = [];

    fetchHandler({
      request,
      respondWith: (response) => responsePromises.push(response),
      waitUntil: (work) => lifetimePromises.push(work),
    });

    await expect(responsePromises[0]).resolves.toBe(cachedResponse);
    await expect(lifetimePromises[0]).resolves.toBe(false);
    expect(cacheMatch).toHaveBeenCalledExactlyOnceWith(request);
  });

  it("usa a raiz em cache quando a navegação pedida não existe", async () => {
    const request = createNavigationRequest("/lisboa/estacoes/alameda");
    const appShellResponse: ServiceWorkerResponse = {
      ok: true,
      clone: vi.fn(),
    };
    const cacheMatch = vi.fn<CacheMatch>(async (cacheRequest) => {
      return cacheRequest === "/" ? appShellResponse : undefined;
    });
    const { fetchHandler } = loadServiceWorker({
      cacheMatch,
      networkError: new Error("Rede indisponível"),
    });
    const responsePromises: Array<Promise<ServiceWorkerResponse>> = [];
    const lifetimePromises: Array<Promise<unknown>> = [];

    fetchHandler({
      request,
      respondWith: (response) => responsePromises.push(response),
      waitUntil: (work) => lifetimePromises.push(work),
    });

    await expect(responsePromises[0]).resolves.toBe(appShellResponse);
    await expect(lifetimePromises[0]).resolves.toBe(false);
    expect(cacheMatch).toHaveBeenNthCalledWith(1, request);
    expect(cacheMatch).toHaveBeenNthCalledWith(2, "/");
  });

  it("entrega a resposta de rede quando a escrita na cache falha", async () => {
    const cacheWrite = createDeferredPromise();
    const networkResponse: ServiceWorkerResponse = {
      ok: true,
      clone: vi.fn(() => ({ body: "cached" })),
    };
    const { fetchHandler, cachePut } = loadServiceWorker({
      cacheWrite: cacheWrite.promise,
      networkResponse,
    });
    const responsePromises: Array<Promise<ServiceWorkerResponse>> = [];
    const lifetimePromises: Array<Promise<unknown>> = [];

    fetchHandler({
      request: createNavigationRequest("/lisboa/linhas"),
      respondWith: (response) => responsePromises.push(response),
      waitUntil: (work) => lifetimePromises.push(work),
    });

    await expect(responsePromises[0]).resolves.toBe(networkResponse);
    await vi.waitFor(() => expect(cachePut).toHaveBeenCalledOnce());

    cacheWrite.reject(new Error("Cache indisponível"));
    await expect(lifetimePromises[0]).resolves.toBe(false);
  });

  it("não guarda respostas HTTP sem sucesso na cache", async () => {
    const networkResponse: ServiceWorkerResponse = {
      ok: false,
      clone: vi.fn(),
    };
    const { fetchHandler, cachePut } = loadServiceWorker({ networkResponse });
    const responsePromises: Array<Promise<ServiceWorkerResponse>> = [];
    const lifetimePromises: Array<Promise<unknown>> = [];

    fetchHandler({
      request: createNavigationRequest("/lisboa/linhas"),
      respondWith: (response) => responsePromises.push(response),
      waitUntil: (work) => lifetimePromises.push(work),
    });

    await expect(responsePromises[0]).resolves.toBe(networkResponse);
    await expect(lifetimePromises[0]).resolves.toBe(false);
    expect(networkResponse.clone).not.toHaveBeenCalled();
    expect(cachePut).not.toHaveBeenCalled();
  });

  it("apresenta uma notificação para um payload push válido", async () => {
    const { pushHandler, showNotification } = loadServiceWorker({});
    const lifetimePromises: Array<Promise<unknown>> = [];

    pushHandler({
      data: { json: () => validPushPayload() },
      waitUntil: (work) => lifetimePromises.push(work),
    });
    await lifetimePromises[0];

    expect(showNotification).toHaveBeenCalledWith(
      "Problemas na Linha Azul",
      expect.objectContaining({
        body: "A Linha Azul está com problemas.",
        icon: "/assets/favicon.svg",
        tag: "metrolivetime:lisboa:Azul",
        data: expect.objectContaining({
          network: "lisboa",
          line: "Azul",
          url: "/lisboa/linhas",
        }),
      }),
    );
  });

  it.each([
    undefined,
    { json: () => { throw new Error("invalid json"); } },
    { json: () => ({ ...validPushPayload(), line: "Roxa" }) },
    { json: () => ({ ...validPushPayload(), unexpected: true }) },
  ])("ignora payloads push inválidos", (data) => {
    const { pushHandler, showNotification } = loadServiceWorker({});
    const waitUntil = vi.fn();
    pushHandler({ data, waitUntil });

    expect(showNotification).not.toHaveBeenCalled();
    expect(waitUntil).not.toHaveBeenCalled();
  });

  it("foca e navega uma janela existente ao clicar", async () => {
    const focus = vi.fn().mockResolvedValue(undefined);
    const navigate = vi.fn().mockResolvedValue(undefined);
    const { notificationClickHandler, openWindow } = loadServiceWorker({
      windowClients: [{
        url: "https://metro-live-time.test/lisboa",
        focus,
        navigate,
      }],
    });
    const close = vi.fn();
    const lifetimePromises: Array<Promise<unknown>> = [];

    notificationClickHandler({
      notification: { close, data: { url: "/lisboa/linhas" } },
      waitUntil: (work) => lifetimePromises.push(work),
    });
    await lifetimePromises[0];

    expect(close).toHaveBeenCalledOnce();
    expect(navigate).toHaveBeenCalledWith("https://metro-live-time.test/lisboa/linhas");
    expect(focus).toHaveBeenCalledOnce();
    expect(openWindow).not.toHaveBeenCalled();
  });

  it("abre uma janela quando não existe nenhuma", async () => {
    const { notificationClickHandler, openWindow } = loadServiceWorker({});
    const lifetimePromises: Array<Promise<unknown>> = [];

    notificationClickHandler({
      notification: { close: vi.fn(), data: { url: "/lisboa/linhas" } },
      waitUntil: (work) => lifetimePromises.push(work),
    });
    await lifetimePromises[0];

    expect(openWindow).toHaveBeenCalledWith("https://metro-live-time.test/lisboa/linhas");
  });

  it("não abre URLs externas fornecidas pela notificação", () => {
    const { notificationClickHandler, openWindow } = loadServiceWorker({});
    const waitUntil = vi.fn();

    notificationClickHandler({
      notification: { close: vi.fn(), data: { url: "https://attacker.example" } },
      waitUntil,
    });

    expect(waitUntil).not.toHaveBeenCalled();
    expect(openWindow).not.toHaveBeenCalled();
  });
});

function loadServiceWorker({
  cacheWrite,
  cacheMatch = async () => undefined,
  networkError,
  networkResponse,
  windowClients = [],
}: {
  cacheWrite?: Promise<void>;
  cacheMatch?: CacheMatch;
  networkError?: Error;
  networkResponse?: ServiceWorkerResponse;
  windowClients?: Array<{
    url: string;
    focus: () => Promise<unknown>;
    navigate?: (url: string) => Promise<unknown>;
  }>;
}) {
  let fetchHandler: FetchHandler | undefined;
  let pushHandler: PushHandler | undefined;
  let notificationClickHandler: NotificationClickHandler | undefined;
  const cachePut = vi.fn(() => cacheWrite ?? Promise.resolve());
  const showNotification = vi.fn().mockResolvedValue(undefined);
  const openWindow = vi.fn().mockResolvedValue(undefined);
  const cache = {
    add: vi.fn(),
    put: cachePut,
  };
  const context = vm.createContext({
    URL,
    caches: {
      delete: vi.fn(),
      keys: vi.fn(async () => []),
      match: cacheMatch,
      open: vi.fn(async () => cache),
    },
    fetch: vi.fn(async () => {
      if (networkError) {
        throw networkError;
      }
      if (!networkResponse) {
        throw new Error("O teste não configurou uma resposta de rede.");
      }

      return networkResponse;
    }),
    self: {
      addEventListener: (eventName: string, handler: unknown) => {
        if (eventName === "fetch") {
          fetchHandler = handler as FetchHandler;
        } else if (eventName === "push") {
          pushHandler = handler as PushHandler;
        } else if (eventName === "notificationclick") {
          notificationClickHandler = handler as NotificationClickHandler;
        }
      },
      clients: {
        claim: vi.fn(),
        matchAll: vi.fn().mockResolvedValue(windowClients),
        openWindow,
      },
      location: { origin: "https://metro-live-time.test" },
      registration: { showNotification },
      skipWaiting: vi.fn(),
    },
  });

  vm.runInContext(serviceWorkerSource, context);

  if (!fetchHandler) {
    throw new Error("O service worker não registou o handler de fetch.");
  }
  if (!pushHandler || !notificationClickHandler) {
    throw new Error("O service worker não registou os handlers de notificações.");
  }

  return {
    fetchHandler,
    pushHandler,
    notificationClickHandler,
    cachePut,
    openWindow,
    showNotification,
  };
}

function createNavigationRequest(pathname: string) {
  return {
    destination: "document",
    method: "GET",
    mode: "navigate",
    url: `https://metro-live-time.test${pathname}`,
  };
}

function createDeferredPromise(): {
  promise: Promise<void>;
  resolve: () => void;
  reject: (error: Error) => void;
} {
  let resolve!: () => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<void>((promiseResolve, promiseReject) => {
    resolve = promiseResolve;
    reject = promiseReject;
  });

  return { promise, resolve, reject };
}

function validPushPayload() {
  return {
    title: "Problemas na Linha Azul",
    body: "A Linha Azul está com problemas.",
    icon: "/assets/favicon.svg",
    network: "lisboa",
    line: "Azul",
    event: "problem_started",
    tag: "metrolivetime:lisboa:Azul",
    url: "/lisboa/linhas",
  };
}
