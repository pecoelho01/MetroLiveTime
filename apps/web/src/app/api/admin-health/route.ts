import { hasValidSession } from "@/server/admin-auth";
import { getAdminHealth } from "@/server/admin-health";
import { errorResponse, jsonResponse } from "@/server/http";

export const runtime = "nodejs";

export async function GET(request: Request) {
  if (!hasValidSession(request)) {
    return jsonResponse({ error: "authentication_required" }, { status: 401 });
  }

  try {
    return jsonResponse(await getAdminHealth());
  } catch (error) {
    return errorResponse(error);
  }
}
