import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { MainNavigation } from "@/components/layout/MainNavigation";
import { ServiceAlert } from "@/components/layout/ServiceAlert";
import { NetworkStatusProvider } from "@/features/line-status/NetworkStatusProvider";
import { getNetworkBySlug } from "@/networks/config";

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
        <header className="mobile-app-header">
          <strong>MetroLiveTime</strong>
          <div>
            <span>{network.label}</span>
            <span className="mobile-app-header__live">
              <span aria-hidden="true" />
              Ao vivo
            </span>
            <ThemeToggle />
          </div>
        </header>
        <MainNavigation network={network} />
        {children}
      </main>
      <ServiceAlert network={network} />
    </NetworkStatusProvider>
  );
}
