import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MetroLiveTime",
    short_name: "MetroLiveTime",
    description: "Próximos metros, estado das linhas e planeamento de viagens.",
    id: "/",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f6f7",
    theme_color: "#f5f6f7",
    lang: "pt-PT",
    icons: [
      {
        src: "/assets/favicon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
