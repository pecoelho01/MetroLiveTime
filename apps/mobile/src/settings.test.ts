import { describe, expect, it } from "vitest";
import { defaultMobileSettings, parseMobileSettings } from "./settings";

describe("parseMobileSettings", () => {
  it("usa as definições por defeito quando não existem dados guardados", () => {
    expect(parseMobileSettings(null)).toEqual(defaultMobileSettings);
  });

  it("preserva definições válidas", () => {
    expect(parseMobileSettings(JSON.stringify({
      darkMode: true,
      favoritesFirst: true,
      notificationLines: ["lisboa:Azul", "lisboa:Verde"],
      notificationPermissionPrompted: true,
      notificationsEnabled: true,
      showStationCodes: false,
    }))).toEqual({
      darkMode: true,
      favoritesFirst: true,
      notificationLines: ["lisboa:Azul", "lisboa:Verde"],
      notificationPermissionPrompted: true,
      notificationsEnabled: true,
      showStationCodes: false,
    });
  });

  it("preenche novas definições com os valores por defeito", () => {
    expect(parseMobileSettings(JSON.stringify({ favoritesFirst: true }))).toEqual({
      darkMode: false,
      favoritesFirst: true,
      notificationLines: [],
      notificationPermissionPrompted: false,
      notificationsEnabled: false,
      showStationCodes: true,
    });
  });

  it("remove subscrições de notificações inválidas ou duplicadas", () => {
    expect(parseMobileSettings(JSON.stringify({
      notificationLines: ["lisboa:Azul", "porto:A", "lisboa:Azul", 3],
    })).notificationLines).toEqual(["lisboa:Azul"]);
  });

  it("rejeita dados guardados que não sejam um objeto", () => {
    expect(() => parseMobileSettings("[]")).toThrow(
      "As definições guardadas têm um formato inválido.",
    );
  });
});
