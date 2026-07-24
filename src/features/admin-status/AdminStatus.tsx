"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";

type HealthStatus = "available" | "degraded" | "unavailable";

interface HealthCheck {
  id: string;
  name: string;
  status: HealthStatus;
  latencyMs: number;
  detail: string;
  lineChecks?: Array<{
    name: string;
    status: HealthStatus;
    detail: string;
  }>;
}

interface HealthPayload {
  status: HealthStatus;
  checkedAt: string;
  checks: HealthCheck[];
  configuration: {
    metroCredentials: boolean;
    interruptionHistory: boolean;
  };
}

const statusLabels: Record<HealthStatus, string> = {
  available: "Disponível",
  degraded: "Condicionado",
  unavailable: "Indisponível",
};

export function AdminStatus() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [pin, setPin] = useState("");
  const [message, setMessage] = useState("");
  const [health, setHealth] = useState<HealthPayload | null>(null);
  const [loading, setLoading] = useState(false);

  const loadHealth = useCallback(async () => {
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin-health", { cache: "no-store" });
      const payload = await response.json() as HealthPayload & { error?: string };
      if (response.status === 401) {
        setAuthenticated(false);
        setHealth(null);
        return;
      }
      if (!response.ok) throw new Error(payload.error || "Não foi possível executar o diagnóstico.");
      setHealth(payload);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível executar o diagnóstico.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin-auth", { cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json() as { authenticated?: boolean };
        if (cancelled) return;
        const active = response.ok && payload.authenticated === true;
        setAuthenticated(active);
        if (active) void loadHealth();
      })
      .catch(() => {
        if (!cancelled) setAuthenticated(false);
      });
    return () => {
      cancelled = true;
    };
  }, [loadHealth]);

  useEffect(() => {
    if (!authenticated) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) void loadHealth();
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [authenticated, loadHealth]);

  async function login(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const payload = await response.json() as {
        authenticated?: boolean;
        remainingAttempts?: number;
        retryAfter?: number;
        error?: string;
      };
      if (!response.ok) {
        if (payload.error === "invalid_pin") {
          throw new Error(`PIN incorreto. ${payload.remainingAttempts ?? 0} tentativas disponíveis.`);
        }
        if (payload.error === "too_many_attempts") {
          throw new Error(`Demasiadas tentativas. Tenta novamente dentro de ${payload.retryAfter ?? 0} segundos.`);
        }
        throw new Error("Não foi possível iniciar sessão.");
      }
      setAuthenticated(true);
      setPin("");
      await loadHealth();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível iniciar sessão.");
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    await fetch("/api/admin-auth", { method: "DELETE" });
    setAuthenticated(false);
    setHealth(null);
  }

  if (authenticated === null) {
    return <main className="admin-shell"><p className="admin-muted">A verificar a sessão…</p></main>;
  }

  return (
    <main className="admin-shell">
      <header className="admin-header">
        <div><p className="eyebrow">Área reservada</p><h1>Estado da API</h1></div>
        {authenticated ? <button className="admin-secondary" type="button" onClick={() => void logout()}>Terminar sessão</button> : null}
      </header>

      {!authenticated ? (
        <section className="admin-panel admin-login" aria-labelledby="loginTitle">
          <div>
            <p className="eyebrow">Autenticação</p>
            <h2 id="loginTitle">Introduz o PIN</h2>
            <p className="admin-muted">O acesso fica válido neste dispositivo durante oito horas.</p>
          </div>
          <form className="admin-pin-form" onSubmit={login}>
            <label htmlFor="pinInput">PIN de 4 dígitos</label>
            <div className="admin-pin-row">
              <input
                id="pinInput"
                type="password"
                inputMode="numeric"
                pattern="[0-9]{4}"
                maxLength={4}
                autoComplete="current-password"
                value={pin}
                required
                onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, 4))}
              />
              <button type="submit" disabled={loading}>{loading ? "A entrar…" : "Entrar"}</button>
            </div>
            <p className={`admin-message${message ? " error" : ""}`} role="status">{message}</p>
          </form>
        </section>
      ) : (
        <section className="admin-dashboard" aria-labelledby="dashboardTitle">
          <div className="admin-panel admin-summary">
            <div><p className="eyebrow">Diagnóstico atual</p><h2 id="dashboardTitle">Serviços monitorizados</h2></div>
            <div className="admin-summary-actions">
              <span className={`admin-status-badge ${health?.status || ""}`}>
                {health ? statusLabels[health.status] : "A verificar"}
              </span>
              <button className="admin-secondary" type="button" disabled={loading} onClick={() => void loadHealth()}>Atualizar</button>
            </div>
          </div>
          <p className={`admin-message${message ? " error" : ""}`} role="status">{message}</p>
          <div className="admin-health-grid" aria-live="polite">
            {health?.checks.map((check) => (
              <article className={`admin-health-card ${check.status}`} key={check.id}>
                <div className="admin-health-card__heading">
                  <h3>{check.name}</h3>
                  <span>{statusLabels[check.status]}</span>
                </div>
                <p>{check.detail}</p>
                <small>{check.latencyMs} ms</small>
                {check.lineChecks?.map((line) => (
                  <div className={`admin-line-check ${line.status}`} key={line.name}>
                    <strong>{line.name}</strong><span>{line.detail}</span>
                  </div>
                ))}
              </article>
            ))}
          </div>
          <section className="admin-panel admin-configuration">
            <div><p className="eyebrow">Ambiente</p><h2>Configuração</h2></div>
            <div className="admin-config-list">
              <div><span>Credenciais do Metro</span><strong>{health?.configuration.metroCredentials ? "Configuradas" : "Em falta"}</strong></div>
              <div><span>Histórico de interrupções</span><strong>{health?.configuration.interruptionHistory ? "Configurado" : "Em falta"}</strong></div>
            </div>
          </section>
        </section>
      )}
    </main>
  );
}
