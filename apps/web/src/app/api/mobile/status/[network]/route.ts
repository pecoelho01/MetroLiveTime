import { getNetworkBySlug } from "@/app/lib/metro/config";
import { lineStatusService } from "@/server/features/line-status/line-status.service";
import { createHttpError, errorResponse, jsonResponse } from "@/server/http";
import {
  createMobileLisbonStatus,
  isValidLisbonStatusPayload,
} from "@/server/mobile";

export const runtime = "nodejs";

interface MobileStatusContext {
  params: Promise<{
    network: string;
  }>;
}

export async function GET(
  _request: Request,
  context: MobileStatusContext,
): Promise<Response> {
  const { network: requestedNetwork } = await context.params;
  const network = getNetworkBySlug(requestedNetwork);

  if (!network) {
    return jsonResponse({ error: "network_not_found" }, { status: 404 });
  }

  if (network.dataMode === "estimated") {
    return jsonResponse({
      network: network.slug,
      availability: "unavailable",
      generatedAt: new Date().toISOString(),
      lines: network.statusLines.map((line) => ({
        line,
        state: "unknown",
        label: "Sem dados em tempo real",
        reason: "",
      })),
    });
  }

  try {
    const statusPayload = await lineStatusService.getStatus();
    if (!isValidLisbonStatusPayload(statusPayload)) {
      throw createHttpError("A fonte externa devolveu um estado de linhas inválido.", 502);
    }

    return jsonResponse(
      {
        network: network.slug,
        availability: "live",
        generatedAt: new Date().toISOString(),
        lines: createMobileLisbonStatus(statusPayload),
      },
      {
        cacheControl: "public, max-age=15, s-maxage=15, stale-while-revalidate=30",
      },
    );
  } catch (error) {
    return errorResponse(error);
  }
}
