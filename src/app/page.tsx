import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Escolher rede",
};

export default function NetworkChoicePage() {
  return (
    <main id="networkChoice" className="network-choice" aria-labelledby="networkChoiceTitle">
      <div className="network-choice__inner">
        <p className="eyebrow">MetroLiveTime</p>
        <h1 id="networkChoiceTitle">Qual rede?</h1>
        <div className="network-options">
          <Link className="network-option" href="/lisboa">
            <strong>Metro de Lisboa</strong>
            <span>Tempos reais</span>
          </Link>
          <Link className="network-option" href="/porto">
            <strong>Metro do Porto</strong>
            <span>Horários estimados</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
