import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JourneyPlanner } from "@/features/journey/JourneyPlanner";
import { getNetworkBySlug } from "@/networks/config";
import "@/styles/journey.css";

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
