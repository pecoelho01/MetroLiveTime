import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LineStatusPage } from "@/app/(metro)/[network]/linhas/ui/LineStatusPage";
import { getNetworkBySlug } from "@/app/lib/metro/config";
import "@/app/(metro)/[network]/linhas/page.css";

export const metadata: Metadata = { title: "Linhas" };

export default async function LinesPage({
  params,
}: {
  params: Promise<{ network: string }>;
}) {
  const { network: networkSlug } = await params;
  const network = getNetworkBySlug(networkSlug);
  if (!network) notFound();
  return <LineStatusPage network={network} />;
}
