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
});

function loadServiceWorker({
  cacheWrite,
  networkResponse,
}: {
  cacheWrite: Promise<void>;
  networkResponse: ServiceWorkerResponse;
}) {
  let fetchHandler: FetchHandler | undefined;
  const cachePut = vi.fn(() => cacheWrite);
  const cache = {
    add: vi.fn(),
    put: cachePut,
  };
  const context = vm.createContext({
    URL,
    caches: {
      delete: vi.fn(),
      keys: vi.fn(async () => []),
      match: vi.fn(async () => undefined),
      open: vi.fn(async () => cache),
    },
    fetch: vi.fn(async () => networkResponse),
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

function createDeferredPromise(): {
  promise: Promise<void>;
  resolve: () => void;
} {
  let resolve!: () => void;
  const promise = new Promise<void>((promiseResolve) => {
    resolve = promiseResolve;
  });

  return { promise, resolve };
}
