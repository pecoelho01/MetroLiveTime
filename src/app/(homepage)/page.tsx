import type { Metadata } from "next";
import { NetworkChoice } from "@/app/(homepage)/ui/NetworkChoice";

export const metadata: Metadata = {
  title: "Escolher rede",
};

export default function NetworkChoicePage() {
  return <NetworkChoice />;
}
