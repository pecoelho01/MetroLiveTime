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
          </div>
        </header>

        <div className="network-choice__intro">
          <h1 id="networkChoiceTitle">Escolhe a rede</h1>
        </div>

        <div className="network-options">
          <Link className="network-option" href="/lisboa">
            <strong>Metro de Lisboa</strong>
            <span className="network-option__meta">
              <i aria-hidden="true" />
              Tempos reais
            </span>
          </Link>
          <Link className="network-option" href="/porto">
            <strong>Metro do Porto</strong>
            <span className="network-option__meta network-option__meta--estimated">
              <i aria-hidden="true" />
              Horários estimados
            </span>
          </Link>
        </div>
      </div>
    </main>
  );
}
