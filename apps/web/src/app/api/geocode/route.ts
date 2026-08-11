import { errorResponse, jsonResponse } from "@/server/http";
import { getGeocode } from "@/server/location";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  try {
    return jsonResponse(await getGeocode(
      url.searchParams.get("q"),
      url.searchParams.get("network") === "porto" ? "porto" : "lisbon",
    ));
  } catch (error) {
    return errorResponse(error);
  }
}
