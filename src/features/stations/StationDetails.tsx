"use client";

import { useEffect, useMemo, useState } from "react";
import { normalizeText, slugify } from "@/lib/text";
import { lisbonLimitedAccessibilityStations } from "@/networks/lisbon/data";
import type { NetworkConfig, Station } from "@/networks/types";

type DetailPanel = "times" | "location" | "accessibility";

interface ElevatorEquipment {
  number: string;
  location: string;
  operational: boolean;
}

interface ElevatorStationStatus {
  name: string;
  operational: number;
  outOfService: number;
  total: number;
  equipment: ElevatorEquipment[];
}

function stationMatchKey(value: string): string {
  return normalizeText(value).replace(/[^a-z0-9]/g, "");
}

function AccordionCard({
  name,
  label,
  activePanel,
  setActivePanel,
  children,
}: {
  name: DetailPanel;
  label: string;
  activePanel: DetailPanel | null;
  setActivePanel: (panel: DetailPanel | null) => void;
  children: React.ReactNode;
}) {
  const expanded = activePanel === name;

  return (
    <section className="station-detail-card">
      <button
        className="station-detail-toggle"
        type="button"
        aria-expanded={expanded}
        onClick={() => setActivePanel(expanded ? null : name)}
      >
        <span>{label}</span><span aria-hidden="true">{expanded ? "−" : "+"}</span>
      </button>
      {!expanded ? null : <div className={`station-detail-panel ${name}-panel`}>{children}</div>}
    </section>
  );
}

function ElevatorStatus({ station }: { station: Station }) {
  const [status, setStatus] = useState<ElevatorStationStatus | null | undefined>(undefined);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/elevators", { cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json() as { stations?: ElevatorStationStatus[] };
        if (!response.ok) throw new Error("Elevadores indisponíveis");
        const stationStatus = payload.stations?.find(
          (item) => stationMatchKey(item.name) === stationMatchKey(station.name),
        ) ?? null;
        if (!cancelled) setStatus(stationStatus);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [station]);

  if (failed) {
    return <div className="elevator-operationality unavailable"><span className="elevator-state-dot unavailable" />Não foi possível consultar o estado atual dos elevadores.</div>;
  }
  if (status === undefined) {
    return <div className="elevator-operationality"><span className="elevator-state-dot loading" />A consultar o estado atual…</div>;
  }
  if (status === null) {
    return <div className="elevator-operationality unavailable"><span className="elevator-state-dot unavailable" />Esta estação não tem elevadores.</div>;
  }

  const disrupted = status.outOfService > 0;
  return (
    <div className={`elevator-operationality ${disrupted ? "disrupted" : "operational"}`}>
      <div className="elevator-summary">
        <span className={`elevator-state-dot ${disrupted ? "disrupted" : "operational"}`} />
        <span>
          <strong>{status.operational} de {status.total} elevadores operacionais</strong>
          {disrupted ? ` · ${status.outOfService} fora de serviço` : ""}
        </span>
      </div>
      <div className="elevator-equipment">
        <div className="elevator-equipment__heading" aria-hidden="true">
          <span>Equipamento</span><span>Localização</span><span>Estado</span>
        </div>
        {status.equipment.map((equipment) => (
          <div className="elevator-equipment__row" key={`${equipment.number}-${equipment.location}`}>
            <strong className="elevator-equipment__number">
              <span className="elevator-symbol" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/elevator.svg" alt="" />
              </span>
              Elevador {equipment.number}
            </strong>
            <span className="elevator-equipment__location">{equipment.location}</span>
            <span className={`elevator-equipment__state ${equipment.operational ? "operational" : "disrupted"}`}>
              <span>{equipment.operational ? "Operacional" : "Fora de serviço"}</span>
              <span className={`elevator-state-dot ${equipment.operational ? "operational" : "disrupted"}`} />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Accessibility({ station, network }: { station: Station; network: NetworkConfig }) {
  const details = useMemo(() => {
    if (network.id === "porto") {
      return {
        full: true,
        route: "Elevadores nas estações subterrâneas e rampas nas estações de superfície.",
        boarding: "Cais e veículos nivelados, sem degraus no embarque.",
        information: "Informação visual e sonora nos veículos e nas estações.",
        source: "https://www.metrodoporto.pt/pages/316",
      };
    }

    const full = !lisbonLimitedAccessibilityStations.has(station.code);
    return {
      full,
      route: full
        ? "Elevadores ligam a rua, o átrio e os cais."
        : "Acesso feito por escadas e, quando disponível, escadas rolantes.",
      boarding: full
        ? "Rampa de acesso ao comboio disponível com apoio do operador."
        : "Não existe um percurso contínuo sem escadas entre a rua e os cais.",
      information: "Sinalização visual e recursos de orientação na estação.",
      source: `https://www.metrolisboa.pt/viajar/${slugify(station.name)}/`,
    };
  }, [network.id, station]);

  return (
    <div>
      <div className={`accessibility-status ${details.full ? "full" : "limited"}`}>
        <span className="accessibility-status__dot" aria-hidden="true" />
        <div>
          <strong>{details.full ? "Acessibilidade plena" : "Acessibilidade condicionada"}</strong>
          <p>{details.full ? "Existe um percurso acessível entre a rua e os cais." : "Não existe um percurso contínuo sem escadas entre a rua e os cais."}</p>
        </div>
      </div>
      <dl className="accessibility-list">
        <div>
          <dt>Operacionalidade dos elevadores</dt>
          <dd>{network.id === "lisbon" ? <ElevatorStatus station={station} /> : "O operador não disponibiliza o estado dos elevadores em tempo real."}</dd>
        </div>
        <div><dt>Acesso aos cais</dt><dd>{details.route}</dd></div>
        <div><dt>Embarque</dt><dd>{details.boarding}</dd></div>
        <div><dt>Informação</dt><dd>{details.information}</dd></div>
      </dl>
      <p className="accessibility-warning">O estado dos equipamentos pode mudar. Confirma elevadores e escadas antes da viagem.</p>
      <a className="accessibility-source" href={details.source} target="_blank" rel="noreferrer">
        Consultar informação oficial
      </a>
    </div>
  );
}

export function StationDetails({
  station,
  network,
  times,
}: {
  station: Station;
  network: NetworkConfig;
  times: React.ReactNode;
}) {
  const [activePanel, setActivePanel] = useState<DetailPanel | null>("times");
  const mapQuery = encodeURIComponent(`${network.id === "porto" ? "Metro do Porto" : "Metro"} ${station.name}`);

  useEffect(() => {
    setActivePanel("times");
  }, [station.code]);

  return (
    <>
      <AccordionCard name="times" label="Tempos" activePanel={activePanel} setActivePanel={setActivePanel}>
        {times}
      </AccordionCard>
      <AccordionCard name="location" label="Localização" activePanel={activePanel} setActivePanel={setActivePanel}>
        <iframe
          className="location-map"
          title={`Mapa da estação ${station.name}`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
        />
        <a
          className="maps-link"
          href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
          target="_blank"
          rel="noreferrer"
        >
          Abrir no Google Maps
        </a>
      </AccordionCard>
      <AccordionCard name="accessibility" label="Acessibilidade" activePanel={activePanel} setActivePanel={setActivePanel}>
        <Accessibility station={station} network={network} />
      </AccordionCard>
    </>
  );
}
