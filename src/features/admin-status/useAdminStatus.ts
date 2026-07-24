"use client";

import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import type { HealthPayload } from "@/features/admin-status/types";

const HEALTH_REFRESH_INTERVAL_MS = 60_000;

interface LoginResponse {
  authenticated?: boolean;
  remainingAttempts?: number;
  retryAfter?: number;
  error?: string;
}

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
      const response = await fetch(
        "/api/admin-health",
        { cache: "no-store" },
      );
      const payload = await response.json() as HealthPayload & {
        error?: string;
      };

      if (response.status === 401) {
        setAuthenticated(false);
        setHealth(null);
        return;
      }
      if (!response.ok) {
        throw new Error(
          payload.error || "Não foi possível executar o diagnóstico.",
        );
      }

      setHealth(payload);
    } catch (error) {
      setMessage(errorMessage(
        error,
        "Não foi possível executar o diagnóstico.",
      ));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      try {
        const response = await fetch(
          "/api/admin-auth",
          { cache: "no-store" },
        );
        const payload = await response.json() as {
          authenticated?: boolean;
        };
        if (cancelled) {
          return;
        }

        const sessionIsActive = (
          response.ok && payload.authenticated === true
        );
        setAuthenticated(sessionIsActive);
        if (sessionIsActive) {
          void loadHealth();
        }
      } catch {
        if (!cancelled) {
          setAuthenticated(false);
        }
      }
    }

    void restoreSession();
    return () => {
      cancelled = true;
    };
  }, [loadHealth]);

  useEffect(() => {
    if (!authenticated) {
      return;
    }

    const timer = window.setInterval(() => {
      if (!document.hidden) {
        void loadHealth();
      }
    }, HEALTH_REFRESH_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [authenticated, loadHealth]);

  function setPin(value: string) {
    setPinValue(value.replace(/\D/g, "").slice(0, 4));
  }

  async function login(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/admin-auth", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ pin }),
      });
      const payload = await response.json() as LoginResponse;

      if (!response.ok) {
        throw new Error(loginErrorMessage(payload));
      }

      setAuthenticated(true);
      setPinValue("");
      await loadHealth();
    } catch (error) {
      setMessage(errorMessage(
        error,
        "Não foi possível iniciar sessão.",
      ));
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

function loginErrorMessage(payload: LoginResponse): string {
  if (payload.error === "invalid_pin") {
    return (
      `PIN incorreto. ${payload.remainingAttempts ?? 0} `
      + "tentativas disponíveis."
    );
  }
  if (payload.error === "too_many_attempts") {
    return (
      "Demasiadas tentativas. Tenta novamente dentro de "
      + `${payload.retryAfter ?? 0} segundos.`
    );
  }

  return "Não foi possível iniciar sessão.";
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}
