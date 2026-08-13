import { jsonResponse } from "@/server/http";

export const runtime = "nodejs";

export async function GET() {
  return jsonResponse(
    {
      error: "endpoint_replaced",
      message: "A pesquisa de destinos passou a usar Google Places Autocomplete.",
    },
    { status: 410 },
  );
}
