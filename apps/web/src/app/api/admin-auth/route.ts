import {
  createAdminSessionController,
  deleteAdminSessionController,
  getAdminSessionController,
} from "@/server/features/admin/admin-auth.controller";

export const runtime = "nodejs";

export const GET = getAdminSessionController;
export const POST = createAdminSessionController;
export const DELETE = deleteAdminSessionController;
