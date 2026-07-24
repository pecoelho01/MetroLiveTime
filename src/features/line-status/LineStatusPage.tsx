"use client";

import { useState } from "react";
import { RefreshButton } from "@/components/ui/RefreshButton";
import { useNetworkStatus } from "@/features/line-status/NetworkStatusProvider";
import {
  formatLineReason,
  formatLineStatus,
  isLineOperational,
  type LineStatus,
} from "@/features/line-status/status-utils";
import {
  emptyInterruptionMetrics,
  useInterruptionSummary,
  type InterruptionMetrics,
} from "@/features/line-status/useInterruptionSummary";
import type { NetworkConfig } from "@/networks/types";

export function LineStatusPage({ network }: { network: NetworkConfig }) {
  const { lines, loading, error, refresh } = useNetworkStatus();
  const summary = useInterruptionSummary(network);
  const [expandedLines, setExpandedLines] = useState(
    () => new Set(network.statusLines),
  );

  function toggleLine(line: string) {
    setExpandedLines((currentLines) => {
      const nextLines = new Set(currentLines);

      if (nextLines.has(line)) {
        nextLines.delete(line);
      } else {
        nextLines.add(line);
      }

      return nextLines;
    });
  }

  return (
    <section id="linesView" className="view active">
      <section className="results visible">
        <div className="section-heading section-heading--actions">
          <div>
            <p className="eyebrow">Estado da rede</p>
            <h2>Linhas</h2>
          </div>
          <RefreshButton
            loading={loading}
            onRefresh={() => void refresh()}
          />
        </div>

        {error && lines.length === 0 ? (
          <p className="notice">
            Não foi possível consultar o estado atual.
          </p>
        ) : null}

        <div className="line-status">
          {network.dataMode === "estimated"
            ? network.statusLines.map((line) => (
              <EstimatedLineCard
                key={line}
                line={line}
                network={network}
              />
            ))
            : lines.map((lineStatus) => (
              <LiveLineCard
                key={lineStatus.line}
                lineStatus={lineStatus}
                network={network}
                metrics={
                  summary?.lines[lineStatus.line]
                  ?? emptyInterruptionMetrics
                }
                expanded={expandedLines.has(lineStatus.line)}
                onToggle={toggleLine}
              />
            ))}
        </div>
      </section>
    </section>
  );
}

function EstimatedLineCard({
  line,
  network,
}: {
  line: string;
  network: NetworkConfig;
}) {
  const lineClass = network.lineClass[line] || "";

  return (
    <article className={`status-card ${lineClass}`}>
      <div className="status-card__summary">
        <div className="status-top">
          <LineTrainIcon />
          <span className="status-code">Linha {line}</span>
        </div>
        <div className="status-state">
          <span className="status-led" />
          <strong>Estimado</strong>
        </div>
        <span className="status-note">dados GTFS locais</span>
      </div>
    </article>
  );
}

function LiveLineCard({
  lineStatus,
  network,
  metrics,
  expanded,
  onToggle,
}: {
  lineStatus: LineStatus;
  network: NetworkConfig;
  metrics: InterruptionMetrics;
  expanded: boolean;
  onToggle: (line: string) => void;
}) {
  const { line, value } = lineStatus;
  const lineClass = network.lineClass[line] || "";
  const disrupted = !isLineOperational(value);
  const reason = formatLineReason(value);
  const cardClasses = [
    "status-card",
    lineClass,
    disrupted ? "disrupted" : "",
  ].filter(Boolean).join(" ");

  return (
    <article className={cardClasses}>
      <button
        className="status-card__toggle"
        type="button"
        aria-expanded={expanded}
        onClick={() => onToggle(line)}
      >
        <div className="status-top">
          <LineTrainIcon />
          <span className="status-code">Linha {line}</span>
          <span className="status-chevron" aria-hidden="true" />
        </div>
        <div className="status-state">
          <span className="status-led" />
          <strong>{formatLineStatus(value)}</strong>
        </div>
        {reason ? <p className="status-detail">{reason}</p> : null}
      </button>

      {expanded ? <InterruptionHistory metrics={metrics} /> : null}
    </article>
  );
}

function LineTrainIcon() {
  return (
    <span className="status-train-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <rect x="6" y="3" width="12" height="15" rx="3" />
        <path d="M8.5 7.5h7M8 13h.01M16 13h.01M9 18l-2 3M15 18l2 3" />
      </svg>
    </span>
  );
}

function InterruptionHistory({
  metrics,
}: {
  metrics: InterruptionMetrics;
}) {
  return (
    <div className="status-history">
      <InterruptionMetric label="24 h" value={metrics.last24Hours} />
      <InterruptionMetric label="7 dias" value={metrics.last7Days} />
      <InterruptionMetric label="30 dias" value={metrics.last30Days} />
    </div>
  );
}

function InterruptionMetric({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{value === 1 ? "interrupção" : "interrupções"}</small>
    </div>
  );
}
