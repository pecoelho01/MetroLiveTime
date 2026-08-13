import { errorResponse, jsonResponse } from "@/server/http";
import { getStationExits } from "@/server/location";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  try {
    return jsonResponse(await getStationExits(
      url.searchParams.get("name"),
      url.searchParams.get("code"),
      url.searchParams.get("lat"),
      url.searchParams.get("lon"),
    ));
  } catch (error) {
    return errorResponse(error);
  }
}
