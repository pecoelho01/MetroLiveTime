"use client";

import { useEffect } from "react";

export function PwaRegistration() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) {
      return;
    }

    if (process.env.NODE_ENV === "development") {
      navigator.serviceWorker.getRegistrations()
        .then((registrations) => Promise.all(
          registrations.map((registration) => registration.unregister()),
        ))
        .catch(() => {
          // A remoção não deve impedir a aplicação de funcionar localmente.
        });
      return;
    }

    navigator.serviceWorker.register("/sw.js").catch(() => {
      // A aplicação continua funcional quando o browser bloqueia service workers.
    });
  }, []);

  return null;
}
