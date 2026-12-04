import {
  removeWebPushSubscriptionController,
  saveWebPushPreferencesController,
} from "@/server/features/web-push/web-push.controller";

export const runtime = "nodejs";

export const POST = saveWebPushPreferencesController;
export const DELETE = removeWebPushSubscriptionController;
