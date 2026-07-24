"use client";

import { useEffect, useState } from "react";
import {
  StationAccessibility,
  StationAccessibilityOverview,
} from "@/features/stations/StationAccessibility";
import type { NetworkConfig, Station } from "@/networks/types";

type DetailPanel = "times" | "location" | "accessibility";

const detailPanels: Array<{ name: DetailPanel; label: string }> = [
  { name: "times", label: "Tempos" },
  { name: "location", label: "Localização" },
  { name: "accessibility", label: "Acessibilidade" },
];

export function StationDetails({
  station,
  network,
  times,
}: {
  station: Station;
  network: NetworkConfig;
  times: React.ReactNode;
}) {
  const [activePanel, setActivePanel] = useState<DetailPanel>("times");

  useEffect(() => {
    setActivePanel("times");
  }, [station.code]);

  return (
    <div className="station-details">
      <div className="station-detail-tabs" role="tablist" aria-label="Informação da estação">
        {detailPanels.map((panel) => {
          const active = panel.name === activePanel;

          return (
            <button
              id={`station-tab-${panel.name}`}
              className={active ? "active" : ""}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls={`station-panel-${panel.name}`}
              key={panel.name}
              onClick={() => setActivePanel(panel.name)}
            >
              {panel.label}
            </button>
          );
        })}
      </div>

      <div className={`station-detail-layout panel-${activePanel}`}>
        <section
          id={`station-panel-${activePanel}`}
          className="station-detail-primary"
          role="tabpanel"
          aria-labelledby={`station-tab-${activePanel}`}
        >
          {activePanel === "times" ? times : null}
          {activePanel === "location" ? (
            <StationLocation station={station} network={network} />
          ) : null}
          {activePanel === "accessibility" ? (
            <StationAccessibility station={station} network={network} />
          ) : null}
        </section>

        {activePanel === "times" ? (
          <StationQuickFacts
            station={station}
            network={network}
            onSelectPanel={setActivePanel}
          />
        ) : null}
      </div>
    </div>
  );
}

function StationQuickFacts({
  station,
  network,
  onSelectPanel,
}: {
  station: Station;
  network: NetworkConfig;
  onSelectPanel: (panel: DetailPanel) => void;
}) {
  const mapQuery = stationMapQuery(station, network);

  return (
    <aside className="station-quick-facts" aria-label="Resumo da estação">
      <section className="station-quick-fact">
        <p className="eyebrow">Acessibilidade</p>
        <StationAccessibilityOverview station={station} network={network} />
        <button
          className="station-quick-fact__action"
          type="button"
          onClick={() => onSelectPanel("accessibility")}
        >
          Ver detalhes
          <span aria-hidden="true">→</span>
        </button>
      </section>

      <section className="station-quick-fact">
        <p className="eyebrow">Localização</p>
        <iframe
          className="location-map location-map--preview"
          title={`Mapa da estação ${station.name}`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
        />
        <strong className="station-location-name">{station.name}</strong>
        <button
          className="station-quick-fact__action"
          type="button"
          onClick={() => onSelectPanel("location")}
        >
          Ver localização
          <span aria-hidden="true">→</span>
        </button>
      </section>
    </aside>
  );
}

function StationLocation({
  station,
  network,
}: {
  station: Station;
  network: NetworkConfig;
}) {
  const mapQuery = stationMapQuery(station, network);

  return (
    <div className="station-location">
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
    </div>
  );
}

function stationMapQuery(
  station: Station,
  network: NetworkConfig,
): string {
  const operatorName = network.id === "porto" ? "Metro do Porto" : "Metro";
  return encodeURIComponent(`${operatorName} ${station.name}`);
}
