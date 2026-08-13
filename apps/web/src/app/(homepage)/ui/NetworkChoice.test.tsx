import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { NetworkChoice } from "@/app/(homepage)/ui/NetworkChoice";

describe("NetworkChoice", () => {
  it("mantém Lisboa disponível e bloqueia o acesso ao Porto", () => {
    const markup = renderToStaticMarkup(<NetworkChoice />);

    expect(markup).toContain('href="/lisboa"');
    expect(markup).not.toContain('href="/porto"');
    expect(markup).toContain("disabled");
    expect(markup).toContain("(Em manutenção, volta em breve)");
  });
});
