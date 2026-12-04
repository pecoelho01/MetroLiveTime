import { getInterruptionSummary } from "@/server/features/interruptions/interruptions.service";
import { errorResponse, jsonResponse } from "@/server/http";

export async function getInterruptionsController(): Promise<Response> {
  try {
    return jsonResponse(await getInterruptionSummary(), {
      cacheControl: "public, max-age=60, s-maxage=60, stale-while-revalidate=120",
    });
  } catch (error) {
    return errorResponse(error);
  }
}
