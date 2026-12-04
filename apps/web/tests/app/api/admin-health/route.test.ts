import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { HealthCheck } from "@/app/admin/status/lib/types";
import { GET } from "@/app/api/admin-health/route";
import {
  adminConfiguration,
  createSessionCookie,
} from "@/server/features/admin/admin-auth.service";
import { getAdminHealth } from "@/server/features/admin/admin-health.service";
import { createHttpError } from "@/server/http";

vi.mock("@/server/features/admin/admin-health.service", () => ({
  getAdminHealth: vi.fn(),
}));

const getAdminHealthMock = vi.mocked(getAdminHealth);

function configureAdmin() {
  vi.stubEnv("ADMIN_STATUS_PIN", "4826");
  vi.stubEnv("ADMIN_SESSION_SECRET", "segredo-de-integracao-com-mais-de-trinta-e-dois-carateres");
}

function healthCheck(id: string): HealthCheck {
  return { id, name: id, status: "available", latencyMs: 1, detail: "Operacional" };
}

function healthRequest(cookie?: string) {
  return new Request("https://metrolivetime.pt/api/admin-health", {
    headers: cookie ? { cookie } : {},
  });
}

describe("Route Handler do diagnóstico administrativo", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    configureAdmin();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("exige sessão e não consulta o diagnóstico sem ela", async () => {
    const response = await GET(healthRequest());

    expect(response.status).toBe(401);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    await expect(response.json()).resolves.toEqual({ error: "authentication_required" });
    expect(getAdminHealthMock).not.toHaveBeenCalled();
  });

  it("devolve o diagnóstico a uma sessão válida", async () => {
    const health: Awaited<ReturnType<typeof getAdminHealth>> = {
      status: "available",
      checkedAt: "2026-08-09T09:00:00.000Z",
      checks: [
        healthCheck("line-status"),
        healthCheck("waiting-times"),
        healthCheck("elevators"),
        healthCheck("interruptions"),
      ],
      configuration: { metroCredentials: true, interruptionHistory: true },
    };
    getAdminHealthMock.mockResolvedValue(health);
    const sessionCookie = createSessionCookie(adminConfiguration()).split(";")[0];

    const response = await GET(healthRequest(sessionCookie));

    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    await expect(response.json()).resolves.toEqual(health);
  });

  it("devolve o estado do erro quando o diagnóstico falha", async () => {
    getAdminHealthMock.mockRejectedValue(createHttpError("Falha do diagnóstico.", 502));
    const sessionCookie = createSessionCookie(adminConfiguration()).split(";")[0];

    const response = await GET(healthRequest(sessionCookie));

    expect(response.status).toBe(502);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });
});
