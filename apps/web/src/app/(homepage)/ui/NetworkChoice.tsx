import Link from "next/link";

export function NetworkChoice() {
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
          <button className="network-option" type="button" disabled>
            <strong>Metro do Porto</strong>
            <span>(Em manutenção, volta em breve)</span>
          </button>
        </div>
      </div>
    </main>
  );
}
