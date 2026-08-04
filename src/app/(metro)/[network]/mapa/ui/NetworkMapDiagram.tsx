"use client";

import type { Route } from "next";
import Link from "next/link";
import { useRef, useState } from "react";
import {
  liveTrainPosition,
  type LiveTrain,
  type LiveTrainPosition,
} from "@/app/(metro)/[network]/mapa/lib/live-map";
import {
  MAP_ZOOM_STEP,
  mapZoomFromWheel,
  MAXIMUM_MAP_ZOOM,
  MINIMUM_MAP_ZOOM,
  scrollPositionAfterZoom,
  shouldZoomMapWithWheel,
} from "@/app/(metro)/[network]/mapa/lib/map-interactions";
import {
  routePoints,
  type MapProjection,
  type ProjectedPoint,
} from "@/app/(metro)/[network]/mapa/lib/map-projection";
import { stationSlug } from "@/app/lib/metro/routing";
import type { NetworkConfig, Station } from "@/app/lib/metro/types";

export function NetworkMapDiagram({
  network,
  projection,
  visibleLines,
  visibleStations,
  visibleTrains,
  selectedTrain,
  zoom,
  now,
  onZoomChange,
  onSelectTrain,
}: {
  network: NetworkConfig;
  projection: MapProjection;
  visibleLines: Array<[string, string[]]>;
  visibleStations: Station[];
  visibleTrains: LiveTrain[];
  selectedTrain: LiveTrain | null;
  zoom: number;
  now: number;
  onZoomChange: (zoom: number) => void;
  onSelectTrain: (train: LiveTrain) => void;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    scrollLeft: number;
    scrollTop: number;
  } | null>(null);
  const draggedRef = useRef(false);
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
    draggedRef.current = false;
    scroller.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }

    const horizontalMovement = event.clientX - drag.startX;
    const verticalMovement = event.clientY - drag.startY;
    if (Math.hypot(horizontalMovement, verticalMovement) > 4) {
      draggedRef.current = true;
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

    if (draggedRef.current) {
      window.setTimeout(() => {
        draggedRef.current = false;
      }, 0);
    }
  }

  function handleClickCapture(event: React.MouseEvent<HTMLDivElement>) {
    if (!draggedRef.current) {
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

    const nativeEvent = event.nativeEvent as WheelEvent & {
      wheelDelta?: number;
    };
    const shouldZoom = shouldZoomMapWithWheel({
      ctrlKey: event.ctrlKey,
      deltaMode: event.deltaMode,
      deltaX: event.deltaX,
      deltaY: event.deltaY,
      metaKey: event.metaKey,
      wheelDelta: nativeEvent.wheelDelta,
    });

    event.preventDefault();

    if (!shouldZoom) {
      scroller.scrollBy({
        left: event.shiftKey && event.deltaX === 0
          ? event.deltaY
          : event.deltaX,
        top: event.shiftKey ? 0 : event.deltaY,
      });
      return;
    }

    const nextZoom = mapZoomFromWheel(zoom, event.deltaY);
    if (nextZoom === zoom) {
      return;
    }

    const bounds = scroller.getBoundingClientRect();
    const viewportX = event.clientX - bounds.left;
    const viewportY = event.clientY - bounds.top;
    const nextScrollLeft = scrollPositionAfterZoom({
      currentScroll: scroller.scrollLeft,
      currentZoom: zoom,
      nextZoom,
      viewportCoordinate: viewportX,
    });
    const nextScrollTop = scrollPositionAfterZoom({
      currentScroll: scroller.scrollTop,
      currentZoom: zoom,
      nextZoom,
      viewportCoordinate: viewportY,
    });

    onZoomChange(nextZoom);
    window.requestAnimationFrame(() => {
      scroller.scrollLeft = nextScrollLeft;
      scroller.scrollTop = nextScrollTop;
    });
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) {
      return;
    }

    const movement = event.shiftKey ? 120 : 48;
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

  return (
    <div
      ref={scrollerRef}
      className={[
        "network-map__scroller",
        isDragging ? "is-dragging" : "",
      ].filter(Boolean).join(" ")}
      tabIndex={0}
      aria-label={[
        "Mapa interativo.",
        "Arraste para deslocar.",
        "Use a roda do rato ou a pinça no trackpad para ampliar.",
      ].join(" ")}
      onClickCapture={handleClickCapture}
      onKeyDown={handleKeyDown}
      onPointerCancel={endPointerDrag}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endPointerDrag}
      onWheel={handleWheel}
    >
      <svg
        className="network-map__svg"
        viewBox={`0 0 ${projection.width} ${projection.height}`}
        role="img"
        aria-label="Mapa do metro em tempo real"
        style={{
          width: `${projection.width * zoom}px`,
          maxWidth: "none",
        }}
      >
        <rect
          className="network-map__background"
          width={projection.width}
          height={projection.height}
        />
        <g className="network-map__tiles" aria-hidden="true">
          {projection.tiles.map((tile) => (
            <image
              className="network-map__tile"
              href={tile.href}
              x={tile.x}
              y={tile.y}
              width={tile.size}
              height={tile.size}
              preserveAspectRatio="none"
              key={tile.href}
            />
          ))}
        </g>
        <g className="metro-map-lines">
          {visibleLines.map(([line, route]) => (
            <polyline
              className={`metro-map-line ${network.lineClass[line] || ""}`}
              points={routePoints(route, projection.points)}
              key={line}
            />
          ))}
        </g>
        <g className="metro-map-stations">
          {visibleStations.map((station) => (
            <MapStation
              key={station.code}
              station={station}
              point={projection.points[station.code]}
              network={network}
            />
          ))}
        </g>
        <g className="live-train-layer">
          {visibleTrains.map((train) => {
            const position = liveTrainPosition(
              train,
              projection.points,
              now,
            );
            if (!position) {
              return null;
            }

            return (
              <MapTrain
                key={train.id}
                train={train}
                position={position}
                selected={selectedTrain?.id === train.id}
                lineClass={network.lineClass[train.line] || ""}
                onSelect={onSelectTrain}
              />
            );
          })}
        </g>
      </svg>
    </div>
  );
}

function MapStation({
  station,
  point,
  network,
}: {
  station: Station;
  point: ProjectedPoint;
  network: NetworkConfig;
}) {
  const isInterchange = station.lines.length > 1;
  const stationUrl = (
    `/${network.slug}/estacoes/${stationSlug(station, network)}`
  ) as Route;

  return (
    <Link
      href={stationUrl}
      aria-label={`Ver tempos de ${station.name}`}
    >
      <g className={`metro-map-station${isInterchange ? " interchange" : ""}`}>
        <title>{station.name}</title>
        <circle
          className="map-hitbox"
          cx={point.x}
          cy={point.y}
          r="18"
        />
        <g
          className="metro-map-station__icon"
          transform={`translate(${point.x} ${point.y})`}
        >
          <path
            className="metro-map-station__roof"
            d="M-9 -2 L0 -9 L9 -2 Z"
          />
          <rect
            className="metro-map-station__building"
            x="-7.5"
            y="-2"
            width="15"
            height="12"
            rx="2"
          />
          <rect
            className="metro-map-station__door"
            x="-2.1"
            y="3"
            width="4.2"
            height="7"
            rx="1"
          />
        </g>
        <text
          className="metro-map-station__label"
          x={point.x + 12}
          y={point.y - 9}
        >
          {station.name}
        </text>
      </g>
    </Link>
  );
}

function MapTrain({
  train,
  position,
  selected,
  lineClass,
  onSelect,
}: {
  train: LiveTrain;
  position: LiveTrainPosition;
  selected: boolean;
  lineClass: string;
  onSelect: (train: LiveTrain) => void;
}) {
  function handleKeyDown(event: React.KeyboardEvent<SVGGElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(train);
    }
  }

  return (
    <g
      className={[
        "metro-map-train",
        lineClass,
        selected ? "selected" : "",
        position.stopped ? "stopped" : "",
      ].filter(Boolean).join(" ")}
      transform={[
        `translate(${position.x.toFixed(1)} ${position.y.toFixed(1)})`,
        `rotate(${position.angle.toFixed(1)})`,
      ].join(" ")}
      role="button"
      tabIndex={0}
      aria-label={`${train.line}, sentido ${train.direction}`}
      onClick={() => onSelect(train)}
      onKeyDown={handleKeyDown}
    >
      <title>{`${train.line} — ${train.direction}`}</title>
      <rect
        className="metro-map-train__shadow"
        x="-18"
        y="-11"
        width="36"
        height="22"
        rx="8"
      />
      <rect
        className="metro-map-train__body"
        x="-16"
        y="-9"
        width="32"
        height="18"
        rx="6"
      />
      <rect
        className="metro-map-train__window"
        x="-9"
        y="-5"
        width="6"
        height="5"
        rx="1.5"
      />
      <rect
        className="metro-map-train__window"
        x="1"
        y="-5"
        width="6"
        height="5"
        rx="1.5"
      />
      <circle className="metro-map-train__light" cx="11" cy="4" r="2" />
    </g>
  );
}
