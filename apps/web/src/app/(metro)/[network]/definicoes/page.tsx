import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NotificationSettings } from "@/app/(metro)/[network]/definicoes/ui/NotificationSettings";
import { getNetworkBySlug } from "@/app/lib/metro/config";
import "@/app/(metro)/[network]/definicoes/page.css";

export const metadata: Metadata = { title: "Definições" };

export default async function SettingsPage({
  params,
}: {
  params: Promise<{ network: string }>;
}) {
  const { network: networkSlug } = await params;
  const network = getNetworkBySlug(networkSlug);
  if (!network) notFound();

  return <NotificationSettings network={network} />;
}
