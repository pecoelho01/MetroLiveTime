import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StationExplorer } from "@/app/(metro)/[network]/home/ui/StationExplorer";
import { getNetworkBySlug } from "@/app/lib/metro/config";

export const metadata: Metadata = { title: "Início" };

export default async function NetworkHomePage({
  params,
}: {
  params: Promise<{ network: string }>;
}) {
  const { network: networkSlug } = await params;
  const network = getNetworkBySlug(networkSlug);
  if (!network) notFound();
  return <StationExplorer network={network} />;
}
