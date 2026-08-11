import {
  metroApiClient,
  type MetroApiClient,
} from "@/server/shared/metro-api/metro-api.client";

export class StationsGateway {
  constructor(private readonly client: MetroApiClient) {}

  fetchWaitingTimes(stationCode: string, timeout?: number): Promise<unknown> {
    const path = stationCode.toUpperCase() === "ALL"
      ? "tempoEspera/Estacao/todos"
      : `tempoEspera/Estacao/${stationCode.toUpperCase()}`;

    return this.client.get(path, { timeout });
  }
}

export const stationsGateway = new StationsGateway(metroApiClient);
