import {
  lineStatusGateway,
  type LineStatusGateway,
} from "@/server/features/line-status/line-status.gateway";

const LINE_STATUS_CACHE_MS = 15_000;

interface CachedLineStatus {
  value: unknown;
  expiresAt: number;
}

export class LineStatusService {
  private cachedStatus: CachedLineStatus | null = null;
  private statusRequest: Promise<unknown> | null = null;

  constructor(private readonly gateway: LineStatusGateway) {}

  async getStatus(): Promise<unknown> {
    if ( this.cachedStatus && Date.now() < this.cachedStatus.expiresAt) {
      return this.cachedStatus.value;
    }
    if (this.statusRequest) {
      return this.statusRequest;
    }

    this.statusRequest = this.gateway
      .fetchStatus()
      .then((status) => {
        this.cachedStatus = {
          value: status,
          expiresAt: Date.now() + LINE_STATUS_CACHE_MS,
        };

        return status;
      })
      .finally(() => {
        this.statusRequest = null;
      });

    return this.statusRequest;
  }
}

export const lineStatusService = new LineStatusService(lineStatusGateway);
