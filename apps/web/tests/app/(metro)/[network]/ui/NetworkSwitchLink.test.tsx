import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { NetworkSwitchLink } from "@/app/(metro)/[network]/ui/NetworkSwitchLink";
import { getNetworkById } from "@/app/lib/metro/config";

describe("NetworkSwitchLink", () => {
  it("leva à escolha de rede e identifica a rede atual", () => {
    const markup = renderToStaticMarkup(
      <NetworkSwitchLink network={getNetworkById("lisbon")} />,
    );

    expect(markup).toContain('href="/"');
    expect(markup).toContain('aria-label="Mudar de metro (atual: Lisboa)"');
    expect(markup).toContain("Lisboa · Mudar");
  });
});
