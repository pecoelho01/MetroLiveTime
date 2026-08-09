import { getNetworkBySlug } from "@/app/lib/metro/config";
import { stationsService } from "@/server/features/stations/stations.service";
import { jsonResponse } from "@/server/http";
import {
  createMobileDepartureGroups,
  getStationByCode,
} from "@/server/mobile";

export const runtime = "nodejs";

interface MobileDeparturesContext {
  params: Promise<{
    network: string;
    station: string;
  }>;
}

export async function GET(
  _request: Request,
  context: MobileDeparturesContext,
): Promise<Response> {
  const { network: requestedNetwork, station: requestedStation } = await context.params;
  const network = getNetworkBySlug(requestedNetwork);

  if (!network) {
    return jsonResponse({ error: "network_not_found" }, { status: 404 });
  }

  const station = getStationByCode(network, requestedStation);
  if (!station) {
    return jsonResponse({ error: "station_not_found" }, { status: 404 });
  }

  const generatedAt = new Date();
  let source: "live" | "estimated" = network.dataMode;
  let warning: "live_unavailable" | null = null;
  let upstreamPayload: unknown = [];

  if (network.dataMode === "live") {
    try {
      upstreamPayload = await stationsService.getDepartures(station.code);
    } catch {
      source = "estimated";
      warning = "live_unavailable";
    }
  }

  const groups = createMobileDepartureGroups(
    upstreamPayload,
    station,
    network,
    generatedAt,
  );
  const hasLiveDepartures = groups.some((group) => group.source === "live");
  if (network.dataMode === "live" && !hasLiveDepartures) {
    source = "estimated";
    warning = "live_unavailable";
  }

  return jsonResponse(
    {
      network: network.slug,
      station: {
        code: station.code,
        name: station.name,
        lines: station.lines,
      },
      source,
      warning,
      generatedAt: generatedAt.toISOString(),
      groups,
    },
    {
      cacheControl: source === "live"
        ? "public, max-age=5, s-maxage=5, stale-while-revalidate=10"
        : "no-store",
    },
  );
}
