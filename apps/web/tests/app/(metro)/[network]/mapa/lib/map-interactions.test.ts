import { describe, expect, it } from "vitest";
import {
  mapMarkerScale,
  mapZoomFromPinch,
  mapZoomFromWheel,
  mapZoomToFit,
  MAXIMUM_MAP_ZOOM,
  MINIMUM_MAP_ZOOM,
  scrollPositionAfterZoom,
  scrollPositionToCenter,
  shouldZoomMapWithWheel,
  stationLabelLevel,
  stepMapZoom,
} from "@/app/(metro)/[network]/mapa/lib/map-interactions";

describe("interações do mapa", () => {
  it("limita o zoom de gestos extremos aos valores suportados", () => {
    expect(mapZoomFromWheel(MAXIMUM_MAP_ZOOM, -10_000)).toBe(MAXIMUM_MAP_ZOOM);
    expect(mapZoomFromWheel(MINIMUM_MAP_ZOOM, 10_000)).toBe(MINIMUM_MAP_ZOOM);
  });

  it("distingue zoom por rato ou pinça de deslocamento no trackpad", () => {
    expect(shouldZoomMapWithWheel({
      ctrlKey: true,
      deltaMode: 0,
      deltaX: 0,
      deltaY: -4,
      metaKey: false,
    })).toBe(true);
    expect(shouldZoomMapWithWheel({
      ctrlKey: false,
      deltaMode: 0,
      deltaX: 18,
      deltaY: 24,
      metaKey: false,
    })).toBe(false);
    expect(shouldZoomMapWithWheel({
      ctrlKey: false,
      deltaMode: 0,
      deltaX: 0,
      deltaY: 100,
      metaKey: false,
      wheelDelta: -120,
    })).toBe(true);
  });

  it("mantém o ponto sob o cursor estável ao ampliar e reduzir", () => {
    const zoomedInScroll = scrollPositionAfterZoom({
      currentScroll: 200,
      currentZoom: 1,
      nextZoom: 2,
      viewportCoordinate: 300,
    });
    const zoomedOutScroll = scrollPositionAfterZoom({
      currentScroll: zoomedInScroll,
      currentZoom: 2,
      nextZoom: 1,
      viewportCoordinate: 300,
    });

    expect(zoomedInScroll).toBe(700);
    expect(zoomedOutScroll).toBe(200);
  });

  it("não produz posições negativas junto à origem do mapa", () => {
    expect(scrollPositionAfterZoom({
      currentScroll: 0,
      currentZoom: 2,
      nextZoom: 0.75,
      viewportCoordinate: 400,
    })).toBe(0);
  });

  it("amplia e reduz pelos botões com o mesmo fator e respeita os limites", () => {
    expect(stepMapZoom(1, "in")).toBe(1.4);
    expect(stepMapZoom(1.4, "out")).toBe(1);
    expect(stepMapZoom(MAXIMUM_MAP_ZOOM, "in")).toBe(MAXIMUM_MAP_ZOOM);
    expect(stepMapZoom(MINIMUM_MAP_ZOOM, "out")).toBe(MINIMUM_MAP_ZOOM);
  });

  it("acompanha a distância entre os dedos na pinça", () => {
    expect(mapZoomFromPinch(1, 100, 200)).toBe(2);
    expect(mapZoomFromPinch(1, 200, 100)).toBe(0.5);
    expect(mapZoomFromPinch(2, 100, 1_000)).toBe(MAXIMUM_MAP_ZOOM);
    expect(mapZoomFromPinch(1.2, 0, 100)).toBe(1.2);
  });

  it("enquadra o mapa preenchendo o ecrã ou mostrando a rede inteira", () => {
    const phone = { width: 370, height: 614 };
    const map = { width: 1_240, height: 1_133 };

    expect(mapZoomToFit(phone, map, "cover")).toBe(0.542);
    expect(mapZoomToFit(phone, map, "contain")).toBe(0.298);
    expect(mapZoomToFit({ width: 200, height: 200 }, map, "contain")).toBe(MINIMUM_MAP_ZOOM);
    expect(mapZoomToFit({ width: 0, height: 0 }, map, "cover")).toBe(1);
  });

  it("centra um ponto do mapa no ecrã sem posições negativas", () => {
    expect(scrollPositionToCenter({ x: 600, y: 400 }, 0.5, { width: 200, height: 100 }))
      .toEqual({ left: 200, top: 150 });
    expect(scrollPositionToCenter({ x: 10, y: 10 }, 1, { width: 200, height: 100 }))
      .toEqual({ left: 0, top: 0 });
  });

  it("aumenta os marcadores com o mapa reduzido, até um limite", () => {
    expect(mapMarkerScale(2)).toBe(1);
    expect(mapMarkerScale(1)).toBe(1);
    expect(mapMarkerScale(0.8)).toBe(1.25);
    expect(mapMarkerScale(0.2)).toBe(1.8);
  });

  it("mostra mais nomes de estações à medida que o zoom aumenta", () => {
    expect(stationLabelLevel(0.5)).toBe("none");
    expect(stationLabelLevel(0.8)).toBe("interchanges");
    expect(stationLabelLevel(1.6)).toBe("all");
  });
});
