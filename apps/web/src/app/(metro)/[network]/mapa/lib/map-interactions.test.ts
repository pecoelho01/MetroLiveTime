import { describe, expect, it } from "vitest";
import {
  mapZoomFromWheel,
  MAXIMUM_MAP_ZOOM,
  MINIMUM_MAP_ZOOM,
  scrollPositionAfterZoom,
  shouldZoomMapWithWheel,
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
});
