import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { MainNavigation } from "@/app/(metro)/[network]/ui/MainNavigation";
import { ServiceAlert } from "@/app/(metro)/[network]/ui/ServiceAlert";
import { NetworkStatusProvider } from "@/app/(metro)/[network]/ui/NetworkStatusProvider";
import { getNetworkBySlug } from "@/app/lib/metro/config";
import "@/app/(metro)/[network]/ui/service-alert.css";

export default async function MetroLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ network: string }>;
}) {
  const { network: networkSlug } = await params;
  const network = getNetworkBySlug(networkSlug);
  if (!network) notFound();

  return (
    <NetworkStatusProvider network={network}>
      <main id="appShell" className="shell">
        <MainNavigation network={network} />
        {children}
      </main>
      <ServiceAlert network={network} />
    </NetworkStatusProvider>
  );
}
