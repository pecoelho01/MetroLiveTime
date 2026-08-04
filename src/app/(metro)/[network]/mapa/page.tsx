import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { NetworkMap } from "@/app/(metro)/[network]/mapa/ui/NetworkMap";
import { getNetworkBySlug } from "@/app/lib/metro/config";
import "@/app/(metro)/[network]/mapa/page.css";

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
