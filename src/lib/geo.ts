export type Coordinates = [number, number];

const EARTH_RADIUS_METERS = 6_371_000;

export function distanceInMeters(
  first: Coordinates,
  second: Coordinates,
): number {
  const [firstLatitude, firstLongitude] = first;
  const [secondLatitude, secondLongitude] = second;
  const latitudeDelta = toRadians(secondLatitude - firstLatitude);
  const longitudeDelta = toRadians(secondLongitude - firstLongitude);

  const haversine = (
    Math.sin(latitudeDelta / 2) ** 2
    + Math.cos(toRadians(firstLatitude))
    * Math.cos(toRadians(secondLatitude))
    * Math.sin(longitudeDelta / 2) ** 2
  );

  return (
    EARTH_RADIUS_METERS
    * 2
    * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine))
  );
}

function toRadians(value: number): number {
  return value * Math.PI / 180;
}
