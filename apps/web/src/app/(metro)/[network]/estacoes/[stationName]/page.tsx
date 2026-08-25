import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StationExplorer } from "@/app/(metro)/[network]/home/ui/StationExplorer";
import { getNetworkBySlug } from "@/app/lib/metro/config";
import { stationFromSlug, stationSlug } from "@/app/lib/metro/routing";

export function generateStaticParams({
  params,
}: {
  params: { network: string };
}) {
  const network = getNetworkBySlug(params.network);
  if (!network) return [];

  return network.stations.map((station) => ({
    stationName: stationSlug(station, network),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ network: string; stationName: string }>;
}): Promise<Metadata> {
  const { network: networkSlug, stationName } = await params;
  const network = getNetworkBySlug(networkSlug);
  const station = network ? stationFromSlug(stationName, network) : null;
  return { title: station ? `${station.name} - ${network?.label}` : "Estação" };
}

export default async function StationPage({
  params,
}: {
  params: Promise<{ network: string; stationName: string }>;
}) {
  const { network: networkSlug, stationName } = await params;
  const network = getNetworkBySlug(networkSlug);
  if (!network) notFound();
  const station = stationFromSlug(stationName, network);
  if (!station) notFound();
  return <StationExplorer network={network} initialStation={station} />;
}
