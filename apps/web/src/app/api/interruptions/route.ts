import { errorResponse, jsonResponse } from "@/server/http";
import { getInterruptionSummary } from "@/server/interruptions";

export const runtime = "nodejs";

export async function GET() {
  try {
    return jsonResponse(await getInterruptionSummary(), {
      cacheControl: "public, max-age=60, s-maxage=60, stale-while-revalidate=120",
    });
  } catch (error) {
    return errorResponse(error);
  }
}
