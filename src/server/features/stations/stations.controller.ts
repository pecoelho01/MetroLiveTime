import { stationsService } from "@/server/features/stations/stations.service";
import { errorResponse, jsonResponse } from "@/server/http";

interface StationRouteContext {
  params: Promise<{
    station: string;
  }>;
}

export async function getStationDeparturesController(
  _request: Request,
  context: StationRouteContext,
): Promise<Response> {
  const { station: requestedStation } = await context.params;
  const stationCode = requestedStation.toUpperCase();

  if (stationCode !== "ALL" && !/^[A-Z]{2}$/.test(stationCode)) {
    return jsonResponse(
      { error: "invalid_station" },
      { status: 400 },
    );
  }

  try {
    const departures = await stationsService.getDepartures(stationCode);

    return jsonResponse(departures, {
      cacheControl:
        "public, max-age=5, s-maxage=5, stale-while-revalidate=10",
    });
  } catch (error) {
    return errorResponse(error);
  }
}
