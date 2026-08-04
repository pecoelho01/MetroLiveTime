"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { NetworkConfig, Station } from "@/app/lib/metro/types";

type DetailPanel = "times" | "location" | "accessibility";

const StationAccessibility = dynamic(
  () => import("@/app/(metro)/[network]/home/ui/StationAccessibility")
    .then((module) => module.StationAccessibility),
  {
    loading: () => (
      <div className="station-detail-loading" role="status">
        A preparar a informação de acessibilidade…
      </div>
    ),
  },
);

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

  useEffect(() => {
    setActivePanel("times");
  }, [station.code]);

  return (
    <>
      <AccordionCard
        name="times"
        label="Tempos"
        activePanel={activePanel}
        onChange={setActivePanel}
      >
        {times}
      </AccordionCard>

      <AccordionCard
        name="location"
        label="Localização"
        activePanel={activePanel}
        onChange={setActivePanel}
      >
        <StationLocation station={station} network={network} />
      </AccordionCard>

      <AccordionCard
        name="accessibility"
        label="Acessibilidade"
        activePanel={activePanel}
        onChange={setActivePanel}
      >
        <StationAccessibility station={station} network={network} />
      </AccordionCard>
    </>
  );
}

function AccordionCard({
  name,
  label,
  activePanel,
  onChange,
  children,
}: {
  name: DetailPanel;
  label: string;
  activePanel: DetailPanel | null;
  onChange: (panel: DetailPanel | null) => void;
  children: React.ReactNode;
}) {
  const expanded = activePanel === name;

  return (
    <section className="station-detail-card">
      <button
        className="station-detail-toggle"
        type="button"
        aria-expanded={expanded}
        onClick={() => onChange(expanded ? null : name)}
      >
        <span>{label}</span>
        <span aria-hidden="true">{expanded ? "−" : "+"}</span>
      </button>
      {expanded ? (
        <div className={`station-detail-panel ${name}-panel`}>
          {children}
        </div>
      ) : null}
    </section>
  );
}

function StationLocation({
  station,
  network,
}: {
  station: Station;
  network: NetworkConfig;
}) {
  const operatorName = network.id === "porto" ? "Metro do Porto" : "Metro";
  const mapQuery = encodeURIComponent(`${operatorName} ${station.name}`);

  return (
    <>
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
    </>
  );
}
