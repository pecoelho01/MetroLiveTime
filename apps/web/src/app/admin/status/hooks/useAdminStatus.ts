"use client";

import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import { healthStatusLabels, type HealthPayload } from "@/app/admin/status/lib/types";
import { isRecord } from "@/app/lib/records";

const HEALTH_REFRESH_INTERVAL_MS = 60_000;
const HEALTH_ERROR_MESSAGE = "Não foi possível executar o diagnóstico.";
const LOGIN_ERROR_MESSAGE = "Não foi possível iniciar sessão.";

export function useAdminStatus() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [pin, setPinValue] = useState("");
  const [message, setMessage] = useState("");
  const [health, setHealth] = useState<HealthPayload | null>(null);
  const [loading, setLoading] = useState(false);

  const loadHealth = useCallback(async () => {
    setLoading(true);
    setMessage("");

    try {
      const healthPayload = await fetchHealth();
      if (healthPayload === "unauthorized") {
        setAuthenticated(false);
        setHealth(null);
        return;
      }
      setHealth(healthPayload);
    } catch (error) {
      setMessage(errorMessage(error, HEALTH_ERROR_MESSAGE));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isCancelled = false;

    async function restoreSession() {
      try {
        const isSessionActive = await fetchIsSessionActive();
        if (isCancelled) return;

        setAuthenticated(isSessionActive);
        if (isSessionActive) void loadHealth();
      } catch {
        // Sem resposta válida, o painel pede novamente o PIN.
        if (!isCancelled) setAuthenticated(false);
      }
    }

    void restoreSession();
    return () => {
      isCancelled = true;
    };
  }, [loadHealth]);

  useEffect(() => {
    if (!authenticated) {
      return;
    }

    function refreshVisibleHealth() {
      if (!document.hidden) void loadHealth();
    }

    const timer = window.setInterval(refreshVisibleHealth, HEALTH_REFRESH_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [authenticated, loadHealth]);

  function setPin(pinInput: string) {
    setPinValue(pinInput.replace(/\D/g, "").slice(0, 4));
  }

  async function login(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      await requestLogin(pin);
      setAuthenticated(true);
      setPinValue("");
      await loadHealth();
    } catch (error) {
      setMessage(errorMessage(error, LOGIN_ERROR_MESSAGE));
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    await fetch("/api/admin-auth", { method: "DELETE" });
    setAuthenticated(false);
    setHealth(null);
  }

  return {
    authenticated,
    pin,
    setPin,
    message,
    health,
    loading,
    loadHealth,
    login,
    logout,
  };
}

async function fetchHealth(): Promise<HealthPayload | "unauthorized"> {
  const response = await fetch("/api/admin-health", { cache: "no-store" });
  const payload: unknown = await response.json();

  if (response.status === 401) {
    return "unauthorized";
  }
  if (!response.ok) {
    const errorCode = isRecord(payload) && typeof payload.error === "string" ? payload.error : "";
    throw new Error(errorCode || HEALTH_ERROR_MESSAGE);
  }
  if (!isHealthPayload(payload)) {
    throw new Error(HEALTH_ERROR_MESSAGE);
  }
  return payload;
}

async function fetchIsSessionActive(): Promise<boolean> {
  const response = await fetch("/api/admin-auth", { cache: "no-store" });
  const payload: unknown = await response.json();
  return response.ok && isRecord(payload) && payload.authenticated === true;
}

async function requestLogin(pin: string): Promise<void> {
  const response = await fetch("/api/admin-auth", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ pin }),
  });
  const payload: unknown = await response.json();

  if (!response.ok) {
    throw new Error(loginErrorMessage(payload));
  }
}

/** Validação superficial: o painel só precisa da estrutura de topo para renderizar. */
function isHealthPayload(payload: unknown): payload is HealthPayload {
  return isRecord(payload)
    && typeof payload.status === "string"
    && Object.hasOwn(healthStatusLabels, payload.status)
    && typeof payload.checkedAt === "string"
    && Array.isArray(payload.checks)
    && isRecord(payload.configuration);
}

function loginErrorMessage(payload: unknown): string {
  if (!isRecord(payload)) {
    return LOGIN_ERROR_MESSAGE;
  }
  if (payload.error === "invalid_pin") {
    return `PIN incorreto. ${numberOrZero(payload.remainingAttempts)} tentativas disponíveis.`;
  }
  if (payload.error === "too_many_attempts") {
    return `Demasiadas tentativas. Tenta novamente dentro de ${numberOrZero(payload.retryAfter)} segundos.`;
  }

  return LOGIN_ERROR_MESSAGE;
}

function numberOrZero(count: unknown): number {
  return typeof count === "number" ? count : 0;
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}
