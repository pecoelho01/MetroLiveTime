import { jsonResponse } from "@/server/http";

export const runtime = "nodejs";

export async function GET() {
  return jsonResponse(
    {
      error: "endpoint_removed",
      message: "A morada das saídas deixou de estar disponível.",
    },
    { status: 410 },
  );
}
