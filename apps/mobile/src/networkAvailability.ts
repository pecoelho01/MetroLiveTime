import type { NetworkSlug } from "./api/contracts";

export function isNetworkAvailable(
  slug: string | undefined,
): slug is NetworkSlug {
  return slug === "lisboa";
}
