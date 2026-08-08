"use client";

import { useEffect, useRef, useState } from "react";
import { useNetworkStatus } from "@/app/(metro)/[network]/ui/NetworkStatusProvider";
import {
  formatLineStatus,
  isLineOperational,
} from "@/app/(metro)/[network]/lib/status-utils";
import { claimServiceAlertForSession } from "@/app/(metro)/[network]/ui/service-alert-session";
import type { NetworkConfig } from "@/app/lib/metro/types";

export function ServiceAlert({ network }: { network: NetworkConfig }) {
  const { lines } = useNetworkStatus();
  const [open, setOpen] = useState(false);
  const hasShown = useRef(false);
  const disruptions = lines.filter((status) => !isLineOperational(status.value));

  useEffect(() => {
    if (network.id !== "lisbon" || disruptions.length === 0 || hasShown.current) return;

    hasShown.current = true;
    if (claimServiceAlertForSession(window.sessionStorage)) {
      setOpen(true);
    }
  }, [disruptions.length, network.id]);

  if (!open) return null;

  return (
    <div className="service-alert">
      <div
        className="service-alert__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="serviceAlertTitle"
      >
        <p className="eyebrow">Aviso de circulação</p>
        <h2 id="serviceAlertTitle">Há linhas condicionadas</h2>
        <div className="service-alert__body">
          {disruptions.map(({ line, value }) => (
            <div className="service-alert__line" key={line}>
              <span className={`selected-line ${network.lineClass[line] ?? ""}`} />
              <span><strong>{line}</strong> · {formatLineStatus(value)}</span>
            </div>
          ))}
        </div>
        <button className="service-alert__close" type="button" onClick={() => setOpen(false)}>
          Entendi
        </button>
      </div>
    </div>
  );
}
