import { errorResponse, jsonResponse } from "@/server/http";
import { getStatus } from "@/server/metro-lisboa";

export const runtime = "nodejs";

export async function GET() {
  try {
    return jsonResponse(await getStatus(), {
      cacheControl: "public, max-age=15, s-maxage=15, stale-while-revalidate=30",
    });
  } catch (error) {
    return errorResponse(error);
  }
}
