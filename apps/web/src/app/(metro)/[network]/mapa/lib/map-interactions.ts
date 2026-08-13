export const MINIMUM_MAP_ZOOM = 0.75;
export const MAXIMUM_MAP_ZOOM = 2.4;
export const MAP_ZOOM_STEP = 0.25;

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

interface ZoomScrollPosition {
  currentScroll: number;
  currentZoom: number;
  nextZoom: number;
  viewportCoordinate: number;
}

export function clampMapZoom(zoom: number): number {
  return Math.min(MAXIMUM_MAP_ZOOM, Math.max(MINIMUM_MAP_ZOOM, zoom));
}

export function mapZoomFromWheel(currentZoom: number, deltaY: number): number {
  if (deltaY === 0) {
    return currentZoom;
  }

  const direction = deltaY < 0 ? 1 : -1;
  const change = Math.min(
    Math.abs(deltaY) * WHEEL_ZOOM_SENSITIVITY,
    MAXIMUM_WHEEL_ZOOM_CHANGE,
  );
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
  return Math.max(
    0,
    (currentScroll + viewportCoordinate) * scaleChange - viewportCoordinate,
  );
}

function roundZoom(zoom: number): number {
  return Math.round(zoom * 1_000) / 1_000;
}
