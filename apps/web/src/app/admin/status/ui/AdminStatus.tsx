"use client";

import {
  healthStatusLabels,
  type HealthCheck,
  type HealthLineCheck,
  type HealthPayload,
  type HealthStatus,
} from "@/app/admin/status/lib/types";
import {
  countStatuses,
  createAttentionItems,
  statusPriority,
  type AttentionItem,
} from "@/app/admin/status/lib/dashboard";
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
          <h1>Centro de operações</h1>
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
    <section className="admin-panel admin-login" aria-labelledby="loginTitle">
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
  const checks = health?.checks ?? [];
  const statusCounts = countStatuses(checks);
  const attentionItems = createAttentionItems(checks);

  return (
    <section className="admin-dashboard" aria-labelledby="dashboardTitle">
      <section className="admin-panel admin-overview">
        <div className="admin-overview__heading">
          <div>
            <p className="eyebrow">Diagnóstico atual</p>
            <h2 id="dashboardTitle">Visão geral</h2>
          </div>
          <span className="admin-status-badge" data-status={health?.status}>
            {health ? healthStatusLabels[health.status] : "A verificar"}
          </span>
        </div>

        <div className="admin-metrics" aria-label="Resumo dos serviços">
          <StatusMetric status="available" count={statusCounts.available} />
          <StatusMetric status="degraded" count={statusCounts.degraded} />
          <StatusMetric status="unavailable" count={statusCounts.unavailable} />
        </div>

        <div className="admin-refresh-bar">
          <div>
            <span>Última verificação</span>
            <strong>{health ? formatCheckedAt(health.checkedAt) : "Em curso"}</strong>
            <small>Atualização automática a cada minuto</small>
          </div>
          <button
            className="admin-secondary"
            type="button"
            disabled={loading}
            onClick={() => void onRefresh()}
          >
            {loading ? "A verificar…" : "Atualizar agora"}
          </button>
        </div>
      </section>

      <AdminMessage message={message} stale={Boolean(message && health)} />

      <AttentionPanel items={attentionItems} />
      <NetworkOperation checks={checks} />
      <HealthCheckList checks={checks} />
      <ConfigurationPanel configuration={health?.configuration} />
    </section>
  );
}

function StatusMetric({
  status,
  count,
}: {
  status: HealthStatus;
  count: number;
}) {
  return (
    <div className="admin-metric" data-status={status}>
      <span>{healthStatusLabels[status]}</span>
      <strong>{count}</strong>
    </div>
  );
}

function AttentionPanel({ items }: { items: AttentionItem[] }) {
  return (
    <section className="admin-panel admin-attention" aria-labelledby="attentionTitle">
      <div className="admin-section-heading">
        <div>
          <p className="eyebrow">Triagem</p>
          <h2 id="attentionTitle">Requer atenção</h2>
        </div>
        <span className="admin-section-count">{items.length}</span>
      </div>
      {items.length > 0 ? (
        <div className="admin-attention-list">
          {items.map((item) => (
            <div className="admin-attention-item" data-status={item.status} key={item.id}>
              <span className="admin-health-card__indicator" aria-hidden="true" />
              <div>
                <strong>{item.name}</strong>
                <p>{item.detail}</p>
              </div>
              <span>{healthStatusLabels[item.status]}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="admin-empty-state">Não existem situações que exijam atenção.</p>
      )}
    </section>
  );
}

function NetworkOperation({ checks }: { checks: HealthCheck[] }) {
  const lineStatusCheck = checks.find((check) => check.id === "line-status");
  const elevatorCheck = checks.find((check) => check.id === "elevators");

  if (!lineStatusCheck?.lineChecks && !elevatorCheck) {
    return null;
  }

  return (
    <section className="admin-panel admin-operation" aria-labelledby="operationTitle">
      <div className="admin-section-heading">
        <div>
          <p className="eyebrow">Rede de Lisboa</p>
          <h2 id="operationTitle">Situação operacional</h2>
        </div>
      </div>
      {lineStatusCheck?.lineChecks ? (
        <div className="admin-line-checks">
          {lineStatusCheck.lineChecks.map((line) => (
            <LineCheck line={line} key={line.name} />
          ))}
        </div>
      ) : null}
      {elevatorCheck ? (
        <div className="admin-operation-summary" data-status={elevatorCheck.status}>
          <strong>Elevadores</strong>
          <span>{elevatorCheck.detail}</span>
        </div>
      ) : null}
    </section>
  );
}

function LineCheck({ line }: { line: HealthLineCheck }) {
  return (
    <div className="admin-line-check" data-status={line.status}>
      <strong>
        <span aria-hidden="true" />
        Linha {line.name}
      </strong>
      <span>{line.detail}</span>
    </div>
  );
}

function HealthCheckList({ checks }: { checks: HealthCheck[] }) {
  const sortedChecks = [...checks].sort((left, right) => (
    statusPriority[left.status] - statusPriority[right.status]
  ));

  return (
    <section className="admin-services" aria-labelledby="servicesTitle">
      <div className="admin-section-heading admin-services__heading">
        <div>
          <p className="eyebrow">Diagnóstico técnico</p>
          <h2 id="servicesTitle">Serviços e fontes</h2>
        </div>
      </div>
      <div className="admin-service-list" aria-live="polite">
        {sortedChecks.map((check) => (
          <HealthCheckRow check={check} key={check.id} />
        ))}
      </div>
    </section>
  );
}

function HealthCheckRow({ check }: { check: HealthCheck }) {
  return (
    <article className="admin-service-row" data-status={check.status}>
      <div className="admin-service-row__identity">
        <span className="admin-health-card__indicator" aria-hidden="true" />
        <div>
          <h3>{check.name}</h3>
          <p>{check.detail}</p>
        </div>
      </div>
      <div className="admin-service-row__diagnostic">
        <span>Diagnóstico</span>
        <strong>{diagnosticLabel(check)}</strong>
      </div>
      <div className="admin-service-row__latency">
        <span>Latência</span>
        <strong>{check.latencyMs} ms</strong>
      </div>
      <span className="admin-health-card__status">
        {healthStatusLabels[check.status]}
      </span>
      {check.status !== "available" ? (
        <p className="admin-service-row__action">
          <strong>Próximo passo:</strong> {recommendedAction(check)}
        </p>
      ) : null}
    </article>
  );
}

function ConfigurationPanel({
  configuration,
}: {
  configuration: HealthPayload["configuration"] | undefined;
}) {
  return (
    <section className="admin-panel admin-configuration" aria-labelledby="configurationTitle">
      <div className="admin-section-heading">
        <div>
          <p className="eyebrow">Ambiente</p>
          <h2 id="configurationTitle">Configuração das fontes</h2>
        </div>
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

function AdminMessage({
  message,
  stale = false,
}: {
  message: string;
  stale?: boolean;
}) {
  if (!message) {
    return null;
  }

  return (
    <p className="admin-message error" role="status">
      {stale ? "Falha na atualização. A apresentar os últimos dados disponíveis. " : ""}
      {message}
    </p>
  );
}

function diagnosticLabel(check: HealthCheck): string {
  if (check.statusCode) {
    return `HTTP ${check.statusCode}`;
  }
  return check.status === "available" ? "Resposta válida" : "Resposta parcial";
}

function recommendedAction(check: HealthCheck): string {
  if (check.statusCode === 401 || check.statusCode === 403) {
    return "validar as credenciais da fonte e repetir o diagnóstico.";
  }
  if (check.statusCode === 504) {
    return "verificar a disponibilidade da fonte e os respetivos timeouts.";
  }
  if (check.id === "waiting-times") {
    return "configurar ou validar as credenciais do Metro.";
  }
  if (check.id === "interruptions") {
    return "validar a configuração do histórico de interrupções.";
  }
  if (check.id === "elevators") {
    return "consultar as estações com equipamentos fora de serviço.";
  }
  return "confirmar a resposta da fonte e repetir o diagnóstico.";
}

function formatCheckedAt(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Hora desconhecida";
  }

  return new Intl.DateTimeFormat("pt-PT", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(date);
}
