import { errorResponse, jsonResponse } from "@/server/http";
import { getElevatorStatus } from "@/server/metro-lisboa";

export const runtime = "nodejs";

export async function GET() {
  try {
    return jsonResponse(await getElevatorStatus(), {
      cacheControl: "public, max-age=60, s-maxage=60, stale-while-revalidate=300",
    });
  } catch (error) {
    return errorResponse(error);
  }
}
