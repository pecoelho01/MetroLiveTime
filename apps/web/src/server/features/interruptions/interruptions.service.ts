import { fetchInterruptionSummaryPayload } from "@/server/features/interruptions/interruptions.gateway";
import { mapInterruptionSummary } from "@/server/features/interruptions/interruptions.mapper";
import type { SupabaseRpcDependencies } from "@/server/shared/supabase/supabase-rpc.client";

export async function getInterruptionSummary(dependencies: SupabaseRpcDependencies = {}) {
  return mapInterruptionSummary(await fetchInterruptionSummaryPayload(dependencies));
}
