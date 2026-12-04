import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DELETE, GET, POST } from "@/app/api/admin-auth/route";

const CLIENT_IP_HEADER = "x-test-client-ip";
const VALID_PIN = "4826";
let clientCounter = 0;
let clientIp = "";

function configureAdmin() {
  vi.stubEnv("ADMIN_STATUS_PIN", VALID_PIN);
  vi.stubEnv("ADMIN_SESSION_SECRET", "segredo-de-integracao-com-mais-de-trinta-e-dois-carateres");
}

function authRequest(method: string, body?: string) {
  return new Request("https://metrolivetime.pt/api/admin-auth", {
    method,
    headers: { "content-type": "application/json", [CLIENT_IP_HEADER]: clientIp },
    body,
  });
}

function pinRequest(pin: string) {
  return authRequest("POST", JSON.stringify({ pin }));
}

describe("Route Handler de autenticação administrativa", () => {
  beforeEach(() => {
    // Cada teste usa um cliente novo porque as tentativas falhadas ficam em memória.
    clientCounter += 1;
    clientIp = `192.0.2.${clientCounter}`;
    vi.stubEnv("RATE_LIMIT_TRUSTED_IP_HEADER", CLIENT_IP_HEADER);
    vi.stubEnv("VERCEL", "");
    configureAdmin();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("responde 503 quando o acesso administrativo não está configurado", async () => {
    vi.stubEnv("ADMIN_STATUS_PIN", "");

    const response = await GET(authRequest("GET"));

    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toEqual({ error: "admin_not_configured" });
  });

  it("indica que não existe sessão sem cookie", async () => {
    const response = await GET(authRequest("GET"));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ authenticated: false });
  });

  it("reconhece uma sessão válida a partir do cookie", async () => {
    const login = await POST(pinRequest(VALID_PIN));
    const sessionCookie = String(login.headers.get("Set-Cookie")).split(";")[0];
    const request = authRequest("GET");
    request.headers.set("cookie", sessionCookie);

    const response = await GET(request);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ authenticated: true });
  });

  it("limpa as tentativas falhadas depois de um login correto", async () => {
    await POST(pinRequest("0000"));
    await POST(pinRequest("0000"));
    expect((await POST(pinRequest(VALID_PIN))).status).toBe(200);

    const response = await POST(pinRequest("0000"));

    await expect(response.json()).resolves.toMatchObject({ remainingAttempts: 4 });
  });

  it("rejeita um PIN inválido com 401", async () => {
    const response = await POST(pinRequest("0000"));

    expect(response.status).toBe(401);
    expect(response.headers.get("Retry-After")).toBeNull();
    await expect(response.json()).resolves.toEqual({
      error: "invalid_pin",
      remainingAttempts: 4,
      retryAfter: 0,
    });
  });

  it("rejeita JSON inválido com 400", async () => {
    const response = await POST(authRequest("POST", "{"));

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      error: "invalid_request",
      message: "Pedido JSON inválido.",
    });
  });

  it("cria a sessão com o PIN correto", async () => {
    const response = await POST(pinRequest(VALID_PIN));

    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(response.headers.get("Set-Cookie")).toContain("metro_admin_session=");
    expect(response.headers.get("Set-Cookie")).toContain("HttpOnly");
    await expect(response.json()).resolves.toEqual({ authenticated: true });
  });

  it("bloqueia o cliente depois de demasiadas tentativas falhadas", async () => {
    for (let attempt = 1; attempt <= 4; attempt += 1) {
      expect((await POST(pinRequest("0000"))).status).toBe(401);
    }
    const lastFailedAttempt = await POST(pinRequest("0000"));
    expect(lastFailedAttempt.status).toBe(401);
    expect(Number(lastFailedAttempt.headers.get("Retry-After"))).toBeGreaterThan(0);

    const blocked = await POST(pinRequest(VALID_PIN));

    expect(blocked.status).toBe(429);
    expect(Number(blocked.headers.get("Retry-After"))).toBeGreaterThan(0);
    const blockedBody = await blocked.json();
    expect(blockedBody.error).toBe("too_many_attempts");
    expect(blockedBody.retryAfter).toBeGreaterThan(0);
  });

  it("termina a sessão limpando o cookie", async () => {
    const response = await DELETE();

    expect(response.status).toBe(200);
    expect(response.headers.get("Set-Cookie")).toContain("metro_admin_session=;");
    expect(response.headers.get("Set-Cookie")).toContain("Max-Age=0");
    await expect(response.json()).resolves.toEqual({ authenticated: false });
  });
});
