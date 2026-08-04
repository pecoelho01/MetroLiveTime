import { RefreshButton } from "@/app/ui/RefreshButton";
import { DepartureCards } from "@/app/(metro)/[network]/home/ui/DepartureCards";
import { StationDetails } from "@/app/(metro)/[network]/home/ui/StationDetails";
import type { DeparturesViewState } from "@/app/(metro)/[network]/home/lib/types";
import type { NetworkConfig, Station } from "@/app/lib/metro/types";

export function StationResults({
  network,
  station,
  departures,
}: {
  network: NetworkConfig;
  station: Station | null;
  departures: DeparturesViewState;
}) {
  return (
    <section className={`results${station ? " visible" : ""}`}>
      {station ? (
        <>
          <SelectedStationHeader
            station={station}
            network={network}
            loading={departures.loading}
            onRefresh={departures.refresh}
          />
          <StationDetails
            station={station}
            network={network}
            times={(
              <>
                {departures.estimatedFallback ? (
                  <div className="notice">
                    {estimatedDataMessage(network)}
                  </div>
                ) : null}
                <DepartureCards
                  groups={departures.groups}
                  station={station}
                  network={network}
                  loading={departures.loading}
                />
              </>
            )}
          />
        </>
      ) : null}
    </section>
  );
}

function SelectedStationHeader({
  station,
  network,
  loading,
  onRefresh,
}: {
  station: Station;
  network: NetworkConfig;
  loading: boolean;
  onRefresh: () => Promise<void>;
}) {
  return (
    <div className="selected">
      <div>
        <p
          className="selected-lines"
          aria-label={station.lines.join(", ")}
        >
          {station.lines.map((line) => (
            <span
              className={`selected-line ${network.lineClass[line] || ""}`}
              key={line}
              aria-hidden="true"
            />
          ))}
        </p>
        <h2>{station.name}</h2>
      </div>
      <RefreshButton
        loading={loading}
        onRefresh={() => void onRefresh()}
      />
    </div>
  );
}

function estimatedDataMessage(network: NetworkConfig): string {
  return network.id === "porto"
    ? "O Metro do Porto está a usar horários estimados a partir de dados GTFS."
    : "Sem dados em tempo real. A mostrar estimativas por horário/intervalo.";
}
