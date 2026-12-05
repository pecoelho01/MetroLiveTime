// Limite absoluto; o mínimo efetivo é o zoom em que o mapa ainda enche a área (ver useMapPanAndZoom).
export const MINIMUM_MAP_ZOOM = 0.2;
export const MAXIMUM_MAP_ZOOM = 2.4;
/** Fator multiplicativo dos botões e do teclado: o mesmo passo parece igual com o mapa pequeno ou grande. */
export const MAP_ZOOM_STEP_FACTOR = 1.4;

// Abaixo de 1, os marcadores crescem para não ficarem minúsculos nem impossíveis de tocar.
const MAXIMUM_MARKER_SCALE = 1.8;
const INTERCHANGE_LABELS_MINIMUM_ZOOM = 0.8;
const ALL_LABELS_MINIMUM_ZOOM = 1.6;

const MAXIMUM_WHEEL_ZOOM_CHANGE = 0.24;
const WHEEL_ZOOM_SENSITIVITY = 0.002;
const MOUSE_WHEEL_PIXEL_THRESHOLD = 80;

interface WheelGesture {
  ctrlKey: boolean;
  deltaMode: number;
  deltaX: number;
  deltaY: number;
  metaKey: boolean;
  wheelDelta?: number;
}

export interface MapSize {
  width: number;
  height: number;
}

export interface MapScrollPosition {
  left: number;
  top: number;
}

/** "cover" preenche o ecrã numa das dimensões; "contain" mostra o mapa inteiro. */
export type MapFitMode = "cover" | "contain";

export type StationLabelLevel = "none" | "interchanges" | "all";

interface ZoomScrollPosition {
  currentScroll: number;
  currentZoom: number;
  nextZoom: number;
  viewportCoordinate: number;
}

export function clampMapZoom(zoom: number): number {
  return Math.min(MAXIMUM_MAP_ZOOM, Math.max(MINIMUM_MAP_ZOOM, zoom));
}

export function stepMapZoom(currentZoom: number, direction: "in" | "out"): number {
  const nextZoom = direction === "in"
    ? currentZoom * MAP_ZOOM_STEP_FACTOR
    : currentZoom / MAP_ZOOM_STEP_FACTOR;
  return roundZoom(clampMapZoom(nextZoom));
}

/** Zoom da pinça: proporcional à variação da distância entre os dois dedos. */
export function mapZoomFromPinch(startZoom: number, startDistance: number, currentDistance: number) {
  if (startDistance <= 0 || currentDistance <= 0) {
    return startZoom;
  }
  return roundZoom(clampMapZoom(startZoom * (currentDistance / startDistance)));
}

export function mapZoomToFit(viewport: MapSize, map: MapSize, mode: MapFitMode): number {
  if (viewport.width <= 0 || viewport.height <= 0 || map.width <= 0 || map.height <= 0) {
    return 1;
  }

  const horizontalZoom = viewport.width / map.width;
  const verticalZoom = viewport.height / map.height;
  const fitZoom = mode === "cover"
    ? Math.max(horizontalZoom, verticalZoom)
    : Math.min(horizontalZoom, verticalZoom);
  return roundZoom(clampMapZoom(fitZoom));
}

/** Posição de scroll que põe um ponto do mapa (em coordenadas sem zoom) no centro do ecrã. */
export function scrollPositionToCenter(
  point: { x: number; y: number },
  zoom: number,
  viewport: MapSize,
): MapScrollPosition {
  return {
    left: Math.max(0, point.x * zoom - viewport.width / 2),
    top: Math.max(0, point.y * zoom - viewport.height / 2),
  };
}

export function mapMarkerScale(zoom: number): number {
  if (zoom <= 0) {
    return MAXIMUM_MARKER_SCALE;
  }
  return roundZoom(Math.min(MAXIMUM_MARKER_SCALE, Math.max(1, 1 / zoom)));
}

export function stationLabelLevel(zoom: number): StationLabelLevel {
  if (zoom >= ALL_LABELS_MINIMUM_ZOOM) {
    return "all";
  }
  if (zoom >= INTERCHANGE_LABELS_MINIMUM_ZOOM) {
    return "interchanges";
  }
  return "none";
}

export function mapZoomFromWheel(currentZoom: number, deltaY: number): number {
  if (deltaY === 0) {
    return currentZoom;
  }

  const direction = deltaY < 0 ? 1 : -1;
  const change = Math.min(Math.abs(deltaY) * WHEEL_ZOOM_SENSITIVITY, MAXIMUM_WHEEL_ZOOM_CHANGE);
  const nextZoom = currentZoom * (1 + direction * change);

  return roundZoom(clampMapZoom(nextZoom));
}

export function shouldZoomMapWithWheel(gesture: WheelGesture): boolean {
  if (gesture.ctrlKey || gesture.metaKey || gesture.deltaMode !== 0) {
    return true;
  }

  const isDiscreteLegacyWheel = (
    typeof gesture.wheelDelta === "number"
    && Math.abs(gesture.wheelDelta) >= 120
    && gesture.wheelDelta % 120 === 0
  );
  const isLargeVerticalWheel = (
    Math.abs(gesture.deltaX) < 1
    && Math.abs(gesture.deltaY) >= MOUSE_WHEEL_PIXEL_THRESHOLD
  );

  return isDiscreteLegacyWheel || isLargeVerticalWheel;
}

export function scrollPositionAfterZoom({
  currentScroll,
  currentZoom,
  nextZoom,
  viewportCoordinate,
}: ZoomScrollPosition): number {
  if (currentZoom <= 0 || currentZoom === nextZoom) {
    return currentScroll;
  }

  const scaleChange = nextZoom / currentZoom;
  return Math.max(0, (currentScroll + viewportCoordinate) * scaleChange - viewportCoordinate);
}

function roundZoom(zoom: number): number {
  return Math.round(zoom * 1_000) / 1_000;
}
