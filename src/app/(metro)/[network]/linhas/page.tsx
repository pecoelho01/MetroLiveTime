import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LineStatusPage } from "@/features/line-status/LineStatusPage";
import { getNetworkBySlug } from "@/networks/config";
import "@/styles/line-status.css";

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
