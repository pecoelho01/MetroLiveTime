import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cancelDestinationSearch,
  type DestinationSearchRequest,
} from "@/app/(metro)/[network]/viagem/hooks/useDestinationSuggestions";

describe("cancelamento da pesquisa de destinos", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("cancela o debounce e o pedido remoto ao fechar as sugestões", () => {
    vi.useFakeTimers();
    const searchStarted = vi.fn();
    const searchRequest: DestinationSearchRequest = {
      controller: new AbortController(),
      timer: setTimeout(searchStarted, 450) as unknown as ReturnType<
        typeof setTimeout
      >,
    };

    cancelDestinationSearch(searchRequest);
    vi.advanceTimersByTime(450);

    expect(searchStarted).not.toHaveBeenCalled();
    expect(searchRequest.timer).toBeNull();
    expect(searchRequest.controller.signal.aborted).toBe(true);
  });
});
