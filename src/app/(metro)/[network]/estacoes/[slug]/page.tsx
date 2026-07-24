import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StationExplorer } from "@/features/stations/StationExplorer";
import { getNetworkBySlug } from "@/networks/config";
import { stationFromSlug } from "@/networks/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ network: string; slug: string }>;
}): Promise<Metadata> {
  const { network: networkSlug, slug } = await params;
  const network = getNetworkBySlug(networkSlug);
  const station = network ? stationFromSlug(slug, network) : null;
  return { title: station ? `${station.name} - ${network?.label}` : "Estação" };
}

export default async function StationPage({
  params,
}: {
  params: Promise<{ network: string; slug: string }>;
}) {
  const { network: networkSlug, slug } = await params;
  const network = getNetworkBySlug(networkSlug);
  if (!network) notFound();
  const station = stationFromSlug(slug, network);
  if (!station) notFound();
  return <StationExplorer network={network} initialStation={station} />;
}
