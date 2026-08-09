import Image from "next/image";
import Link from "next/link";

export function NetworkChoice() {
  return (
    <main id="networkChoice" className="network-choice" aria-labelledby="networkChoiceTitle">
      <div className="network-choice__inner">
        <header className="network-choice__header">
          <div className="network-choice__brand">
            <Image
              src="/assets/favicon.svg"
              alt=""
              width={42}
              height={42}
              priority
            />
            <span>MetroLiveTime</span>
          </div>
          <span className="network-choice__status">
            <i aria-hidden="true" />
            Sistema operacional
          </span>
        </header>

        <div className="network-choice__intro">
          <p className="eyebrow">Escolher rede</p>
          <h1 id="networkChoiceTitle">Qual metro queres acompanhar?</h1>
        </div>

        <div className="network-options">
          <Link className="network-option" href="/lisboa">
            <span className="network-option__index">01 / LIS</span>
            <strong>Metro de Lisboa</strong>
            <span className="network-option__meta">
              <i aria-hidden="true" />
              Tempos reais
            </span>
            <span className="network-option__arrow" aria-hidden="true">
              ↗
            </span>
          </Link>
          <Link className="network-option" href="/porto">
            <span className="network-option__index">02 / OPO</span>
            <strong>Metro do Porto</strong>
            <span className="network-option__meta network-option__meta--estimated">
              <i aria-hidden="true" />
              Horários estimados
            </span>
            <span className="network-option__arrow" aria-hidden="true">
              ↗
            </span>
          </Link>
        </div>

        <p className="network-choice__footnote">
          Informação de circulação, partidas e planeamento num só lugar.
        </p>
      </div>
    </main>
  );
}
