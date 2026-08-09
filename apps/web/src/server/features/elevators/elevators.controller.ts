import { elevatorsService } from "@/server/features/elevators/elevators.service";
import { errorResponse, jsonResponse } from "@/server/http";

export async function getElevatorsController(): Promise<Response> {
  try {
    const elevators = await elevatorsService.getStatus();

    return jsonResponse(elevators, {
      cacheControl:
        "public, max-age=60, s-maxage=60, stale-while-revalidate=300",
    });
  } catch (error) {
    return errorResponse(error);
  }
}
