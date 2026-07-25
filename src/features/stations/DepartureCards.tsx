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
  "1.º comboio",
  "2.º comboio",
  "3.º comboio",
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
  const visibleTrains = group.trains.slice(0, 3);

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

      <div className={`train-times train-times--${visibleTrains.length}`}>
        {visibleTrains.map((train, index) => (
          <DepartureTime
            key={`${train.vehicleId}-${train.destination}-${index}`}
            train={train}
            index={index}
            station={station}
            network={network}
          />
        ))}
      </div>

      {group.source === "estimated" ? (
        <p className="train-meta">Estimativa por horário/intervalo</p>
      ) : null}
    </article>
  );
}

function DepartureTime({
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
    <div className="train-time">
      <strong className="train-label">
        {trainLabels[index] || `Previsão ${index + 1}`}
      </strong>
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
