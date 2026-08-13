import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JourneyPlanner } from "@/app/(metro)/[network]/viagem/ui/JourneyPlanner";
import { getNetworkBySlug } from "@/app/lib/metro/config";
import "@/app/(metro)/[network]/viagem/page.css";

export const metadata: Metadata = { title: "Viagem" };

export default async function JourneyPage({
  params,
}: {
  params: Promise<{ network: string }>;
}) {
  const { network: networkSlug } = await params;
  const network = getNetworkBySlug(networkSlug);
  if (!network) notFound();
  return <JourneyPlanner network={network} />;
}
