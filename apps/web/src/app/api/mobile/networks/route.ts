import { getPublicNetworkCatalog } from "@/server/mobile";
import { jsonResponse } from "@/server/http";

export const runtime = "nodejs";

export function GET(): Response {
  return jsonResponse(
    { networks: getPublicNetworkCatalog() },
    { cacheControl: "public, max-age=3600, s-maxage=86400" },
  );
}
