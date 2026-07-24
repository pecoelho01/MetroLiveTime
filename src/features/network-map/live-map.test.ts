import { describe, expect, it } from "vitest";
import {
  liveTrainPosition,
  liveTrainsFromPayload,
} from "@/features/network-map/live-map";
import { createMapProjection } from "@/features/network-map/map-projection";
import { getNetworkById } from "@/networks/config";

describe("mapa em tempo real", () => {
  const network = getNetworkById("lisbon");
  const fetchedAt = new Date("2026-07-24T18:00:00Z").getTime();
  const payload = {
    resposta: [
      {
        stop_id: "MP",
        comboio: "1B",
        tempoChegada1: 89,
        comboio2: "2B",
        tempoChegada2: 400,
        destino: "45",
      },
      {
        stop_id: "PI",
        comboio: "1B",
        tempoChegada1: 200,
        destino: "45",
      },
    ],
  };

  it("agrupa previsões do mesmo comboio e inclui previsões seguintes", () => {
    const trains = liveTrainsFromPayload(payload, network, { fetchedAt });

    expect(trains).toHaveLength(2);
    expect(trains[0]).toMatchObject({
      id: "Amarela|toward-start|OD|1B",
      stationCode: "MP",
      anchorStationIndex: 11,
      directionSign: -1,
      seconds: 89,
    });
    expect(trains[1].vehicleId).toBe("2B");
  });

  it("interpola a posição do comboio entre estações", () => {
    const [train] = liveTrainsFromPayload(payload, network, { fetchedAt });
    const projection = createMapProjection(network);
    const beforeArrival = liveTrainPosition(
      train,
      projection.points,
      fetchedAt,
    );
    const afterDeparture = liveTrainPosition(
      train,
      projection.points,
      train.anchorArrivalAt + 30_000,
    );

    expect(beforeArrival).toMatchObject({
      nextStationCode: "MP",
      stopped: false,
    });
    expect(afterDeparture).toMatchObject({
      nextStationCode: "PI",
      stopped: false,
    });
    expect(afterDeparture?.x).not.toBe(beforeArrival?.x);
    expect(afterDeparture?.y).not.toBe(beforeArrival?.y);
  });
});
