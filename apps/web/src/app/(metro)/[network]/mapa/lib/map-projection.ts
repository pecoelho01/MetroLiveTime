import type { NetworkConfig } from "@/app/lib/metro/types";

const TILE_SIZE = 256;
const TILE_ZOOM = 13;
const MAP_WIDTH = 1_240;
const MAP_PADDING = 86;
const MINIMUM_MAP_HEIGHT = 780;

export interface ProjectedPoint {
  x: number;
  y: number;
}

export interface MapTile {
  href: string;
  x: number;
  y: number;
  size: number;
}

export interface MapProjection {
  width: number;
  height: number;
  points: Record<string, ProjectedPoint>;
  tiles: MapTile[];
}

interface WorldProjection {
  width: number;
  height: number;
  minimumWorldX: number;
  minimumWorldY: number;
  scale: number;
}

export function createMapProjection(
  network: NetworkConfig,
): MapProjection {
  const stationCoordinates = Object.entries(network.coordinates).filter(
    ([code]) => network.stations.some((station) => station.code === code),
  );
  const worldProjection = createWorldProjection(stationCoordinates);
  const points = Object.fromEntries(
    stationCoordinates.map(([code, [latitude, longitude]]) => [
      code,
      projectCoordinates(latitude, longitude, worldProjection),
    ]),
  );

  return {
    width: worldProjection.width,
    height: worldProjection.height,
    points,
    tiles: createMapTiles(worldProjection),
  };
}

export function routePoints(
  route: string[],
  projection: Record<string, ProjectedPoint>,
): string {
  return route
    .flatMap((stationCode) => {
      const point = projection[stationCode];
      return point ? [`${point.x.toFixed(1)},${point.y.toFixed(1)}`] : [];
    })
    .join(" ");
}

function createWorldProjection(
  stations: Array<[string, [number, number]]>,
): WorldProjection {
  const latitudes = stations.map(([, [latitude]]) => latitude);
  const longitudes = stations.map(([, [, longitude]]) => longitude);
  const minimumWorldX = mapWorldX(Math.min(...longitudes));
  const maximumWorldX = mapWorldX(Math.max(...longitudes));
  const minimumWorldY = mapWorldY(Math.max(...latitudes));
  const maximumWorldY = mapWorldY(Math.min(...latitudes));
  const worldWidth = Math.max(maximumWorldX - minimumWorldX, 1);
  const worldHeight = Math.max(maximumWorldY - minimumWorldY, 1);
  const scale = (MAP_WIDTH - MAP_PADDING * 2) / worldWidth;
  const height = Math.max(
    MINIMUM_MAP_HEIGHT,
    Math.round(worldHeight * scale + MAP_PADDING * 2),
  );

  return {
    width: MAP_WIDTH,
    height,
    minimumWorldX: minimumWorldX - MAP_PADDING / scale,
    minimumWorldY: minimumWorldY - MAP_PADDING / scale,
    scale,
  };
}

function projectCoordinates(
  latitude: number,
  longitude: number,
  projection: WorldProjection,
): ProjectedPoint {
  return {
    x: roundMapCoordinate(
      (mapWorldX(longitude) - projection.minimumWorldX) * projection.scale,
    ),
    y: roundMapCoordinate(
      (mapWorldY(latitude) - projection.minimumWorldY) * projection.scale,
    ),
  };
}

function createMapTiles(projection: WorldProjection): MapTile[] {
  const tileSize = TILE_SIZE * projection.scale;
  const minimumTileX = Math.floor(projection.minimumWorldX / TILE_SIZE);
  const maximumTileX = Math.floor(
    (projection.minimumWorldX + projection.width / projection.scale)
    / TILE_SIZE,
  );
  const minimumTileY = Math.floor(projection.minimumWorldY / TILE_SIZE);
  const maximumTileY = Math.floor(
    (projection.minimumWorldY + projection.height / projection.scale)
    / TILE_SIZE,
  );
  const tileLimit = 2 ** TILE_ZOOM;
  const tiles: MapTile[] = [];

  for (let tileY = minimumTileY; tileY <= maximumTileY; tileY += 1) {
    if (tileY < 0 || tileY >= tileLimit) {
      continue;
    }

    for (let tileX = minimumTileX; tileX <= maximumTileX; tileX += 1) {
      const wrappedTileX = ((tileX % tileLimit) + tileLimit) % tileLimit;
      tiles.push({
        href: `https://tile.openstreetmap.org/${TILE_ZOOM}/${wrappedTileX}/${tileY}.png`,
        x: roundMapCoordinate(
          (tileX * TILE_SIZE - projection.minimumWorldX) * projection.scale,
        ),
        y: roundMapCoordinate(
          (tileY * TILE_SIZE - projection.minimumWorldY) * projection.scale,
        ),
        size: roundMapCoordinate(tileSize + 0.5),
      });
    }
  }

  return tiles;
}

function mapWorldX(longitude: number): number {
  return ((longitude + 180) / 360) * TILE_SIZE * 2 ** TILE_ZOOM;
}

function mapWorldY(latitude: number): number {
  const sine = Math.sin(latitude * Math.PI / 180);
  return (
    0.5 - Math.log((1 + sine) / (1 - sine)) / (4 * Math.PI)
  ) * TILE_SIZE * 2 ** TILE_ZOOM;
}

function roundMapCoordinate(value: number): number {
  return Math.round(value * 1_000) / 1_000;
}
