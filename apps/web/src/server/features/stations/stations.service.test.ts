import { describe, expect, it } from "vitest";
import type { StationsGateway } from "@/server/features/stations/stations.gateway";
import { StationsService } from "@/server/features/stations/stations.service";

describe("serviço de partidas", () => {
  it("limita o snapshot e o fallback para caberem no timeout mobile", async () => {
    const requests: Array<{ stationCode: string; timeout?: number }> = [];
    const gateway: Pick<StationsGateway, "fetchWaitingTimes"> = {
      async fetchWaitingTimes(stationCode, timeout) {
        requests.push({ stationCode, timeout });

        if (stationCode === "ALL") {
          throw new Error("snapshot indisponível");
        }

        return { resposta: [{ stop_id: stationCode, tempoChegada1: 90 }] };
      },
    };
    const service = new StationsService(gateway);

    await expect(service.getDepartures("ap")).resolves.toEqual({
      resposta: [{ stop_id: "AP", tempoChegada1: 90 }],
    });
    expect(requests).toEqual([
      { stationCode: "ALL", timeout: 4_000 },
      { stationCode: "AP", timeout: 4_000 },
    ]);
  });
});
