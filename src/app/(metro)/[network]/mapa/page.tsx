import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { NetworkMap } from "@/features/network-map/NetworkMap";
import { getNetworkBySlug } from "@/networks/config";
import "@/styles/map.css";

export const metadata: Metadata = { title: "Mapa" };

export default async function MapPage({
  params,
}: {
  params: Promise<{ network: string }>;
}) {
  const { network: networkSlug } = await params;
  const network = getNetworkBySlug(networkSlug);
  if (!network) notFound();

  return (
    <Suspense
      fallback={<div className="page-loading">A preparar o mapa…</div>}
    >
      <NetworkMap network={network} />
    </Suspense>
  );
}
