import type { Route } from "next";
import Link from "next/link";
import {
  formatWait,
  liveMapTrainId,
  waitColorClass,
  type Departure,
  type DepartureGroup,
} from "@/features/departures/departures";
import type { NetworkConfig, Station } from "@/networks/types";

const trainLabels = [
  "Próximo comboio",
  "Segundo comboio",
  "Terceiro comboio",
];

export function DepartureCards({
  groups,
  station,
  network,
}: {
  groups: DepartureGroup[];
  station: Station;
  network: NetworkConfig;
}) {
  if (groups.length === 0) {
    return (
      <div className="trains empty">
        <p>Sem tempos disponíveis para esta estação neste momento.</p>
      </div>
    );
  }

  return (
    <div className="trains">
      {groups.map((group) => (
        <DepartureDirection
          key={`${group.line}-${group.destination}`}
          group={group}
          station={station}
          network={network}
        />
      ))}
    </div>
  );
}

function DepartureDirection({
  group,
  station,
  network,
}: {
  group: DepartureGroup;
  station: Station;
  network: NetworkConfig;
}) {
  const lineClass = network.lineClass[group.line] || "default";

  return (
    <article className={`direction ${group.source} line-${lineClass}`}>
      <div className="direction-header">
        <strong
          className="direction-title"
          aria-label={`${group.line} sentido ${group.destination}`}
        >
          <span>Sentido - {group.destination}</span>
        </strong>
        <span className={`source-badge ${group.source}`}>
          {group.source === "estimated" ? "Estimado" : "Tempo real"}
        </span>
      </div>

      {group.trains.slice(0, 3).map((train, index) => (
        <DepartureRow
          key={`${train.vehicleId}-${train.destination}-${index}`}
          train={train}
          index={index}
          station={station}
          network={network}
        />
      ))}
    </article>
  );
}

function DepartureRow({
  train,
  index,
  station,
  network,
}: {
  train: Departure;
  index: number;
  station: Station;
  network: NetworkConfig;
}) {
  const followId = train.source === "live" && index === 0
    ? liveMapTrainId(train, station, network)
    : "";

  return (
    <div className="train-row">
      <div>
        <strong>{trainLabels[index] || `Previsão ${index + 1}`}</strong>
        {train.source === "estimated" ? (
          <div className="train-meta">
            Estimativa por horário/intervalo
          </div>
        ) : null}
      </div>
      <div className="train-actions">
        <div className={`time ${waitColorClass(train)}`}>
          {formatWait(train)}
        </div>
        {followId ? (
          <Link
            className="follow-train-button"
            href={trainMapUrl(followId, station, network)}
          >
            <span>Seguir comboio</span>
          </Link>
        ) : null}
      </div>
    </div>
  );
}

function trainMapUrl(
  followId: string,
  station: Station,
  network: NetworkConfig,
): Route {
  const searchParams = new URLSearchParams({
    comboio: followId,
    estacao: station.code,
  });

  return `/${network.slug}/mapa?${searchParams}` as Route;
}
