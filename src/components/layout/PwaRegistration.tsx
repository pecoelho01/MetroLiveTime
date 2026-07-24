"use client";

import { useEffect } from "react";

export function PwaRegistration() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // A aplicação continua funcional quando o browser bloqueia service workers.
      });
    }
  }, []);

  return null;
}
