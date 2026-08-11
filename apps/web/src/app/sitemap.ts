import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://metrolivetime.pt";
  const sections = ["", "/viagem", "/linhas", "/mapa", "/sobre"];

  return ["lisboa", "porto"].flatMap((network) => {
    return sections.map((section) => ({
      url: `${baseUrl}/${network}${section}`,
      changeFrequency: section === "" || section === "/linhas" ? "hourly" as const : "weekly" as const,
      priority: section === "" ? 1 : 0.7,
    }));
  });
}
