"use client";

import { useEffect, useState } from "react";
import { useNetworkStatus } from "@/features/line-status/NetworkStatusProvider";
import {
  formatLineReason,
  formatLineStatus,
  isLineOperational,
} from "@/features/line-status/status-utils";
import type { NetworkConfig } from "@/networks/types";

interface InterruptionMetrics {
  last24Hours: number;
  last7Days: number;
  last30Days: number;
}

interface InterruptionSummary extends InterruptionMetrics {
  lines: Record<string, InterruptionMetrics>;
}

const emptyMetrics: InterruptionMetrics = {
  last24Hours: 0,
  last7Days: 0,
  last30Days: 0,
};

function InterruptionMetric({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{value === 1 ? "interrupção" : "interrupções"}</small>
    </div>
  );
}

export function LineStatusPage({ network }: { network: NetworkConfig }) {
  const { lines, loading, error, refresh } = useNetworkStatus();
  const [summary, setSummary] = useState<InterruptionSummary | null>(null);
  const [expandedLines, setExpandedLines] = useState(() => new Set(network.statusLines));

  useEffect(() => {
    if (network.id !== "lisbon") return;
    fetch("/api/interruptions")
      .then(async (response) => {
        const payload = await response.json() as InterruptionSummary;
        if (response.ok) setSummary(payload);
      })
      .catch(() => {
        // O estado atual continua disponível sem o histórico.
      });
  }, [network.id]);

  function toggleLine(line: string) {
    setExpandedLines((current) => {
      const next = new Set(current);
      if (next.has(line)) next.delete(line);
      else next.add(line);
      return next;
    });
  }

  return (
    <section id="linesView" className="view active">
      <section className="results visible">
        <div className="section-heading">
          <div><p className="eyebrow">Estado da rede</p><h2>Linhas</h2></div>
          <button type="button" onClick={() => void refresh()} disabled={loading}>Atualizar</button>
        </div>
        {error && lines.length === 0 ? <p className="notice">Não foi possível consultar o estado atual.</p> : null}
        <div className="line-status">
          {network.dataMode === "estimated"
            ? network.statusLines.map((line) => (
              <article className={`status-card ${network.lineClass[line] || ""}`} key={line}>
                <div className="status-top">
                  <span className={`selected-line ${network.lineClass[line] || ""}`} />
                  <span className="status-code">Linha {line}</span>
                </div>
                <div className="status-state"><span className="status-led" /><strong>Estimado</strong></div>
                <span className="status-note">dados GTFS locais</span>
              </article>
            ))
            : lines.map(({ line, value }) => {
              const metrics = summary?.lines?.[line] || emptyMetrics;
              const expanded = expandedLines.has(line);
              const disrupted = !isLineOperational(value);
              const reason = formatLineReason(value);

              return (
                <article className={`status-card ${network.lineClass[line] || ""}${disrupted ? " disrupted" : ""}`} key={line}>
                  <button
                    className="status-card__toggle"
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => toggleLine(line)}
                  >
                    <div className="status-top">
                      <span className="status-train-icon" aria-hidden="true">▣</span>
                      <span className="status-code">Linha {line}</span>
                      <span className="status-chevron" aria-hidden="true" />
                    </div>
                    <div className="status-state"><span className="status-led" /><strong>{formatLineStatus(value)}</strong></div>
                    {reason ? <p className="status-detail">{reason}</p> : null}
                  </button>
                  {expanded ? (
                    <div className="status-history">
                      <InterruptionMetric label="24 h" value={metrics.last24Hours} />
                      <InterruptionMetric label="7 dias" value={metrics.last7Days} />
                      <InterruptionMetric label="30 dias" value={metrics.last30Days} />
                    </div>
                  ) : null}
                </article>
              );
            })}
        </div>
      </section>
    </section>
  );
}
