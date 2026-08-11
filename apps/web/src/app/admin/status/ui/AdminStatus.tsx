"use client";

import {
  healthStatusLabels,
  type HealthCheck,
  type HealthPayload,
} from "@/app/admin/status/lib/types";
import { useAdminStatus } from "@/app/admin/status/hooks/useAdminStatus";

export function AdminStatus() {
  const admin = useAdminStatus();

  if (admin.authenticated === null) {
    return (
      <main className="admin-shell">
        <p className="admin-muted">A verificar a sessão…</p>
      </main>
    );
  }

  return (
    <main className="admin-shell">
      <header className="admin-header">
        <div>
          <p className="eyebrow">Área reservada</p>
          <h1>Estado da API</h1>
        </div>
        {admin.authenticated ? (
          <button
            className="admin-secondary"
            type="button"
            onClick={() => void admin.logout()}
          >
            Terminar sessão
          </button>
        ) : null}
      </header>

      {admin.authenticated ? (
        <HealthDashboard
          health={admin.health}
          message={admin.message}
          loading={admin.loading}
          onRefresh={admin.loadHealth}
        />
      ) : (
        <LoginPanel
          pin={admin.pin}
          message={admin.message}
          loading={admin.loading}
          onPinChange={admin.setPin}
          onSubmit={admin.login}
        />
      )}
    </main>
  );
}

function LoginPanel({
  pin,
  message,
  loading,
  onPinChange,
  onSubmit,
}: {
  pin: string;
  message: string;
  loading: boolean;
  onPinChange: (value: string) => void;
  onSubmit: React.FormEventHandler<HTMLFormElement>;
}) {
  return (
    <section
      className="admin-panel admin-login"
      aria-labelledby="loginTitle"
    >
      <div>
        <p className="eyebrow">Autenticação</p>
        <h2 id="loginTitle">Introduz o PIN</h2>
        <p className="admin-muted">
          O acesso fica válido neste dispositivo durante oito horas.
        </p>
      </div>
      <form className="admin-pin-form" onSubmit={onSubmit}>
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
            onChange={(event) => onPinChange(event.target.value)}
          />
          <button type="submit" disabled={loading}>
            {loading ? "A entrar…" : "Entrar"}
          </button>
        </div>
        <AdminMessage message={message} />
      </form>
    </section>
  );
}

function HealthDashboard({
  health,
  message,
  loading,
  onRefresh,
}: {
  health: HealthPayload | null;
  message: string;
  loading: boolean;
  onRefresh: () => Promise<void>;
}) {
  return (
    <section className="admin-dashboard" aria-labelledby="dashboardTitle">
      <div className="admin-panel admin-summary">
        <div>
          <p className="eyebrow">Diagnóstico atual</p>
          <h2 id="dashboardTitle">Serviços monitorizados</h2>
        </div>
        <div className="admin-summary-actions">
          <span
            className="admin-status-badge"
            data-status={health?.status}
          >
            {health ? healthStatusLabels[health.status] : "A verificar"}
          </span>
          <button
            className="admin-secondary"
            type="button"
            disabled={loading}
            onClick={() => void onRefresh()}
          >
            Atualizar
          </button>
        </div>
      </div>

      <AdminMessage message={message} />
      <HealthCheckGrid checks={health?.checks ?? []} />
      <ConfigurationPanel configuration={health?.configuration} />
    </section>
  );
}

function HealthCheckGrid({ checks }: { checks: HealthCheck[] }) {
  return (
    <div className="admin-health-grid" aria-live="polite">
      {checks.map((check) => (
        <article
          className="admin-health-card"
          data-check-id={check.id}
          data-status={check.status}
          key={check.id}
        >
          <div className="admin-health-card__heading">
            <div>
              <span className="admin-health-card__indicator" aria-hidden="true" />
              <h3>{check.name}</h3>
            </div>
            <span className="admin-health-card__status">
              {healthStatusLabels[check.status]}
            </span>
          </div>
          <div className="admin-health-card__summary">
            <p>{check.detail}</p>
            <small>{check.latencyMs} ms</small>
          </div>
          {check.lineChecks ? (
            <div className="admin-line-checks">
              {check.lineChecks.map((line) => (
                <div
                  className="admin-line-check"
                  data-status={line.status}
                  key={line.name}
                >
                  <strong>
                    <span aria-hidden="true" />
                    {line.name}
                  </strong>
                  <span>{line.detail}</span>
                </div>
              ))}
            </div>
          ) : null}
        </article>
      ))}
    </div>
  );
}

function ConfigurationPanel({
  configuration,
}: {
  configuration: HealthPayload["configuration"] | undefined;
}) {
  return (
    <section className="admin-panel admin-configuration">
      <div>
        <p className="eyebrow">Ambiente</p>
        <h2>Configuração</h2>
      </div>
      <div className="admin-config-list">
        <ConfigurationItem
          label="Credenciais do Metro"
          configured={configuration?.metroCredentials === true}
          configuredLabel="Configuradas"
        />
        <ConfigurationItem
          label="Histórico de interrupções"
          configured={configuration?.interruptionHistory === true}
          configuredLabel="Configurado"
        />
      </div>
    </section>
  );
}

function ConfigurationItem({
  label,
  configured,
  configuredLabel,
}: {
  label: string;
  configured: boolean;
  configuredLabel: string;
}) {
  return (
    <div>
      <span>{label}</span>
      <strong data-configured={configured}>
        {configured ? configuredLabel : "Em falta"}
      </strong>
    </div>
  );
}

function AdminMessage({ message }: { message: string }) {
  return (
    <p
      className={`admin-message${message ? " error" : ""}`}
      role="status"
    >
      {message}
    </p>
  );
}
