// @vitest-environment jsdom

import { cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useFavoriteDepartures } from "@/app/(metro)/[network]/home/hooks/useFavoriteDepartures";
import { getNetworkById } from "@/app/lib/metro/config";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("tempos dos favoritos", () => {
  it("atualiza cada estação sem esperar por um pedido pendente", async () => {
    const network = getNetworkById("lisbon");
    const stations = network.stations.slice(0, 2);
    const fetchMock = vi.fn((url: string, options?: RequestInit) => {
      if (url.includes(stations[0].code)) {
        return Promise.resolve(Response.json({
          resposta: [{ destino: "45", tempoChegada1: 60 }],
        }));
      }

      return new Promise<Response>((_resolve, reject) => {
        options?.signal?.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
      });
    });
    vi.stubGlobal("fetch", fetchMock);

    const { result } = renderHook(() => useFavoriteDepartures(stations, network));

    await waitFor(() => expect(result.current[stations[0].code].loading).toBe(false));
    expect(result.current[stations[0].code].groups).not.toHaveLength(0);
    expect(result.current[stations[1].code].loading).toBe(true);
  });
});
