import {
  elevatorsGateway,
  type ElevatorsGateway,
} from "@/server/features/elevators/elevators.gateway";
import { parseElevatorStatus } from "@/server/features/elevators/elevators.mapper";
import type { ElevatorStatus } from "@/server/features/elevators/elevators.types";
import { createHttpError } from "@/server/http";

const ELEVATOR_STATUS_CACHE_MS = 60_000;

interface CachedElevatorStatus {
  value: ElevatorStatus;
  expiresAt: number;
}

export class ElevatorsService {
  private cachedStatus: CachedElevatorStatus | null = null;
  private statusRequest: Promise<ElevatorStatus> | null = null;

  constructor(private readonly gateway: ElevatorsGateway) {}

  async getStatus(): Promise<ElevatorStatus> {
    if (
      this.cachedStatus
      && Date.now() < this.cachedStatus.expiresAt
    ) {
      return this.cachedStatus.value;
    }

    if (this.statusRequest) {
      return this.statusRequest;
    }

    this.statusRequest = this.fetchCurrentStatus()
      .finally(() => {
        this.statusRequest = null;
      });

    return this.statusRequest;
  }

  private async fetchCurrentStatus(): Promise<ElevatorStatus> {
    const html = await this.gateway.fetchStatusPage();
    const status = parseElevatorStatus(html);

    if (status.stations.length === 0) {
      throw createHttpError(
        "O Metro não devolveu o estado dos elevadores.",
        502,
      );
    }

    this.cachedStatus = {
      value: status,
      expiresAt: Date.now() + ELEVATOR_STATUS_CACHE_MS,
    };

    return status;
  }
}

export const elevatorsService = new ElevatorsService(elevatorsGateway);
