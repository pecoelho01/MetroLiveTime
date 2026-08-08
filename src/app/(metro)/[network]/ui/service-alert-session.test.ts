import { describe, expect, it, vi } from "vitest";
import { claimServiceAlertForSession } from "@/app/(metro)/[network]/ui/service-alert-session";

describe("sessão do aviso de circulação", () => {
  it("reserva a apresentação do aviso apenas uma vez por sessão", () => {
    const entries = new Map<string, string>();
    const storage = {
      getItem: (key: string) => entries.get(key) ?? null,
      setItem: (key: string, value: string) => {
        entries.set(key, value);
      },
    };

    expect(claimServiceAlertForSession(storage)).toBe(true);
    expect(claimServiceAlertForSession(storage)).toBe(false);
  });

  it("mantém o aviso disponível quando o sessionStorage está bloqueado", () => {
    const storage = {
      getItem: vi.fn(() => {
        throw new Error("sessionStorage indisponível");
      }),
      setItem: vi.fn(),
    };

    expect(claimServiceAlertForSession(storage)).toBe(true);
    expect(storage.setItem).not.toHaveBeenCalled();
  });
});
