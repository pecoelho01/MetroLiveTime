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
});

function loadServiceWorker({
  cacheWrite,
  cacheMatch = async () => undefined,
  networkError,
  networkResponse,
}: {
  cacheWrite?: Promise<void>;
  cacheMatch?: CacheMatch;
  networkError?: Error;
  networkResponse?: ServiceWorkerResponse;
}) {
  let fetchHandler: FetchHandler | undefined;
  const cachePut = vi.fn(() => cacheWrite ?? Promise.resolve());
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
      addEventListener: (eventName: string, handler: FetchHandler) => {
        if (eventName === "fetch") {
          fetchHandler = handler;
        }
      },
      clients: { claim: vi.fn() },
      skipWaiting: vi.fn(),
    },
  });

  vm.runInContext(serviceWorkerSource, context);

  if (!fetchHandler) {
    throw new Error("O service worker não registou o handler de fetch.");
  }

  return { fetchHandler, cachePut };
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
