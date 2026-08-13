import type { Metadata } from "next";
import Link from "next/link";
import "@/app/legal.css";

export const metadata: Metadata = { title: "Termos de utilização" };

export default function TermsPage() {
  return (
    <main className="shell legal-page">
      <section className="results visible">
        <div className="section-heading">
          <p className="eyebrow">Informação legal</p>
          <h1>Termos de utilização</h1>
        </div>

        <div className="legal-copy">
          <p>Última atualização: 13 de agosto de 2026.</p>

          <section>
            <h2>Natureza do serviço</h2>
            <p>
              O MetroLiveTime é um projeto independente. Os percursos, tempos,
              distâncias pedonais e acessos apresentados são informativos e
              devem ser confirmados junto dos operadores antes da viagem.
            </p>
          </section>

          <section>
            <h2>Google Maps Platform</h2>
            <p>
              As sugestões e os dados de destinos identificados como Google
              Maps são fornecidos pela Google. Ao utilizar esta funcionalidade,
              aceitas os{" "}
              <a
                href="https://maps.google.com/help/terms_maps/"
                target="_blank"
                rel="noreferrer"
              >
                Termos de Utilização Adicionais do Google Maps/Google Earth
              </a>
              {" "}e os termos aplicáveis do Google Maps Platform.
            </p>
          </section>

          <section>
            <h2>Disponibilidade</h2>
            <p>
              As integrações externas podem estar temporariamente indisponíveis
              ou devolver informação incompleta. O fallback local de estações
              pode continuar disponível nesses casos.
            </p>
          </section>

          <Link className="legal-copy__back" href="/">Voltar ao MetroLiveTime</Link>
        </div>
      </section>
    </main>
  );
}
