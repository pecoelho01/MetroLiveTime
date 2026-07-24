import { errorResponse, jsonResponse } from "@/server/http";
import { getResolvedWaiting } from "@/server/metro-lisboa";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ station: string }> },
) {
  const { station: rawStation } = await context.params;
  const station = rawStation.toUpperCase();
  if (station !== "ALL" && !/^[A-Z]{2}$/.test(station)) {
    return jsonResponse({ error: "invalid_station" }, { status: 400 });
  }

  try {
    return jsonResponse(await getResolvedWaiting(station), {
      cacheControl: "public, max-age=5, s-maxage=5, stale-while-revalidate=10",
    });
  } catch (error) {
    return errorResponse(error);
  }
}
