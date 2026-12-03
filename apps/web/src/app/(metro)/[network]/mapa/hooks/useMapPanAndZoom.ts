"use client";

import { useRef, useState } from "react";
import {
  MAP_ZOOM_STEP,
  mapZoomFromWheel,
  MAXIMUM_MAP_ZOOM,
  MINIMUM_MAP_ZOOM,
  scrollPositionAfterZoom,
  shouldZoomMapWithWheel,
} from "@/app/(metro)/[network]/mapa/lib/map-interactions";

/** Distância mínima, em píxeis, para um toque contar como arrastamento e não como clique. */
const DRAG_THRESHOLD_PX = 4;
const KEYBOARD_SCROLL_PX = 48;
const KEYBOARD_FAST_SCROLL_PX = 120;

interface PointerDrag {
  pointerId: number;
  startX: number;
  startY: number;
  scrollLeft: number;
  scrollTop: number;
}

/**
 * Gere o deslocamento por arrastamento, roda do rato e teclado do mapa, e o zoom
 * centrado no ponteiro. O zoom em si pertence ao componente pai.
 */
export function useMapPanAndZoom(zoom: number, onZoomChange: (zoom: number) => void) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<PointerDrag | null>(null);
  const hasDraggedRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) {
      return;
    }

    const scroller = event.currentTarget;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      scrollLeft: scroller.scrollLeft,
      scrollTop: scroller.scrollTop,
    };
    hasDraggedRef.current = false;
    scroller.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }

    const horizontalMovement = event.clientX - drag.startX;
    const verticalMovement = event.clientY - drag.startY;
    if (Math.hypot(horizontalMovement, verticalMovement) > DRAG_THRESHOLD_PX) {
      hasDraggedRef.current = true;
      setIsDragging(true);
    }

    event.currentTarget.scrollLeft = drag.scrollLeft - horizontalMovement;
    event.currentTarget.scrollTop = drag.scrollTop - verticalMovement;
  }

  function endPointerDrag(event: React.PointerEvent<HTMLDivElement>) {
    if (dragRef.current?.pointerId !== event.pointerId) {
      return;
    }

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragRef.current = null;
    setIsDragging(false);

    if (hasDraggedRef.current) {
      // O clique é disparado depois do pointerup; só depois dele se limpa a marca.
      window.setTimeout(() => {
        hasDraggedRef.current = false;
      }, 0);
    }
  }

  function handleClickCapture(event: React.MouseEvent<HTMLDivElement>) {
    if (!hasDraggedRef.current) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
  }

  function handleWheel(event: React.WheelEvent<HTMLDivElement>) {
    const scroller = scrollerRef.current;
    if (!scroller) {
      return;
    }

    event.preventDefault();

    const shouldZoom = shouldZoomMapWithWheel({
      ctrlKey: event.ctrlKey,
      deltaMode: event.deltaMode,
      deltaX: event.deltaX,
      deltaY: event.deltaY,
      metaKey: event.metaKey,
      wheelDelta: legacyWheelDelta(event.nativeEvent),
    });
    if (shouldZoom) {
      zoomAroundPointer(scroller, event);
    } else {
      scrollWithWheel(scroller, event);
    }
  }

  function zoomAroundPointer(scroller: HTMLDivElement, event: React.WheelEvent<HTMLDivElement>) {
    const nextZoom = mapZoomFromWheel(zoom, event.deltaY);
    if (nextZoom === zoom) {
      return;
    }

    const bounds = scroller.getBoundingClientRect();
    const nextScrollLeft = scrollPositionAfterZoom({
      currentScroll: scroller.scrollLeft,
      currentZoom: zoom,
      nextZoom,
      viewportCoordinate: event.clientX - bounds.left,
    });
    const nextScrollTop = scrollPositionAfterZoom({
      currentScroll: scroller.scrollTop,
      currentZoom: zoom,
      nextZoom,
      viewportCoordinate: event.clientY - bounds.top,
    });

    onZoomChange(nextZoom);
    // O scroll só pode ser ajustado depois de o SVG ser redesenhado com o novo zoom.
    window.requestAnimationFrame(() => {
      scroller.scrollLeft = nextScrollLeft;
      scroller.scrollTop = nextScrollTop;
    });
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) {
      return;
    }

    const movement = event.shiftKey ? KEYBOARD_FAST_SCROLL_PX : KEYBOARD_SCROLL_PX;
    const scroller = event.currentTarget;

    switch (event.key) {
      case "ArrowLeft":
        scroller.scrollBy({ left: -movement });
        break;
      case "ArrowRight":
        scroller.scrollBy({ left: movement });
        break;
      case "ArrowUp":
        scroller.scrollBy({ top: -movement });
        break;
      case "ArrowDown":
        scroller.scrollBy({ top: movement });
        break;
      case "+":
      case "=":
        onZoomChange(Math.min(MAXIMUM_MAP_ZOOM, zoom + MAP_ZOOM_STEP));
        break;
      case "-":
        onZoomChange(Math.max(MINIMUM_MAP_ZOOM, zoom - MAP_ZOOM_STEP));
        break;
      default:
        return;
    }

    event.preventDefault();
  }

  return {
    scrollerRef,
    isDragging,
    scrollerHandlers: {
      onClickCapture: handleClickCapture,
      onKeyDown: handleKeyDown,
      onPointerCancel: endPointerDrag,
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: endPointerDrag,
      onWheel: handleWheel,
    },
  };
}

/** Com Shift, a roda vertical desloca o mapa na horizontal. */
function scrollWithWheel(scroller: HTMLDivElement, event: React.WheelEvent<HTMLDivElement>) {
  scroller.scrollBy({
    left: event.shiftKey && event.deltaX === 0 ? event.deltaY : event.deltaX,
    top: event.shiftKey ? 0 : event.deltaY,
  });
}

/** `wheelDelta` é uma propriedade antiga e não normalizada que só alguns browsers expõem. */
function legacyWheelDelta(event: WheelEvent): number | undefined {
  if ("wheelDelta" in event && typeof event.wheelDelta === "number") {
    return event.wheelDelta;
  }
  return undefined;
}
