const loginPanel = document.querySelector("#loginPanel");
const dashboardPanel = document.querySelector("#dashboardPanel");
const pinForm = document.querySelector("#pinForm");
const pinInput = document.querySelector("#pinInput");
const loginButton = document.querySelector("#loginButton");
const loginMessage = document.querySelector("#loginMessage");
const logoutButton = document.querySelector("#logoutButton");
const refreshButton = document.querySelector("#refreshButton");
const dashboardMessage = document.querySelector("#dashboardMessage");
const overallStatus = document.querySelector("#overallStatus");
const healthChecks = document.querySelector("#healthChecks");
const configurationChecks = document.querySelector("#configurationChecks");

let refreshTimer = null;

pinInput.addEventListener("input", () => {
  pinInput.value = pinInput.value.replace(/\D/g, "").slice(0, 4);
});

pinForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!/^\d{4}$/.test(pinInput.value)) {
    setMessage(loginMessage, "Introduz exatamente quatro dígitos.", true);
    return;
  }

  setLoginLoading(true);
  setMessage(loginMessage, "A validar…");
  try {
    const response = await fetch("/api/admin-auth", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ pin: pinInput.value }),
    });
    const data = await response.json();
    if (!response.ok) throw { response, data };

    pinForm.reset();
    showDashboard();
    await loadHealth();
  } catch (error) {
    const data = error.data || {};
    if (error.response?.status === 429 || data.retryAfter) {
      setMessage(loginMessage, `Demasiadas tentativas. Tenta novamente dentro de ${formatDuration(data.retryAfter)}.`, true);
    } else if (error.response?.status === 503) {
      setMessage(loginMessage, "O acesso administrativo ainda não está configurado no servidor.", true);
    } else {
      const remaining = Number.isFinite(data.remainingAttempts) ? ` Restam ${data.remainingAttempts} tentativas.` : "";
      setMessage(loginMessage, `PIN incorreto.${remaining}`, true);
    }
    pinInput.select();
  } finally {
    setLoginLoading(false);
  }
});

refreshButton.addEventListener("click", loadHealth);
logoutButton.addEventListener("click", async () => {
  await fetch("/api/admin-auth", { method: "DELETE" }).catch(() => {});
  showLogin();
});

async function checkSession() {
  try {
    const response = await fetch("/api/admin-auth");
    const data = await response.json();
    if (response.ok && data.authenticated) {
      showDashboard();
      await loadHealth();
      return;
    }
    if (response.status === 503) {
      setMessage(loginMessage, "Define ADMIN_STATUS_PIN e ADMIN_SESSION_SECRET no servidor para ativar esta área.", true);
    }
  } catch {
    setMessage(loginMessage, "Não foi possível contactar o servidor.", true);
  }
  showLogin({ preserveMessage: true });
}

async function loadHealth() {
  setDashboardLoading(true);
  setMessage(dashboardMessage, "A verificar as fontes externas…");
  try {
    const response = await fetch("/api/admin-health");
    const data = await response.json();
    if (response.status === 401) {
      showLogin();
      setMessage(loginMessage, "A sessão expirou. Introduz novamente o PIN.", true);
      return;
    }
    if (!response.ok) throw new Error("health_failed");

    renderHealth(data);
    const timestamp = new Date(data.checkedAt).toLocaleString("pt-PT", {
      dateStyle: "short",
      timeStyle: "medium",
    });
    setMessage(dashboardMessage, `Última verificação: ${timestamp}. Atualização automática a cada 60 segundos.`);
    scheduleRefresh();
  } catch {
    setMessage(dashboardMessage, "Não foi possível concluir o diagnóstico.", true);
    overallStatus.textContent = "Erro de diagnóstico";
    overallStatus.dataset.status = "unavailable";
  } finally {
    setDashboardLoading(false);
  }
}

function renderHealth(data) {
  const labels = {
    available: "Disponível",
    degraded: "Degradado",
    unavailable: "Indisponível",
  };
  overallStatus.textContent = labels[data.status] || "Desconhecido";
  overallStatus.dataset.status = data.status;

  healthChecks.replaceChildren(...data.checks.map((check) => {
    const article = document.createElement("article");
    article.className = "admin-health-card";

    const top = document.createElement("div");
    top.className = "admin-health-top";
    const name = document.createElement("h3");
    name.textContent = check.name;
    const badge = document.createElement("span");
    badge.className = "admin-status-badge";
    badge.dataset.status = check.status;
    badge.textContent = labels[check.status] || "Desconhecido";
    top.append(name, badge);

    const detail = document.createElement("p");
    detail.textContent = check.detail;
    const latency = document.createElement("small");
    latency.textContent = `${check.latencyMs} ms${check.statusCode ? ` · HTTP ${check.statusCode}` : ""}`;
    article.append(top, detail);
    if (Array.isArray(check.lineChecks)) article.append(renderLineChecks(check.lineChecks));
    article.append(latency);
    return article;
  }));

  configurationChecks.replaceChildren(
    configurationRow("Credenciais do Metro", data.configuration.metroCredentials),
    configurationRow("Histórico de interrupções", data.configuration.interruptionHistory),
  );
}

function renderLineChecks(lines) {
  const list = document.createElement("div");
  list.className = "admin-line-checks";

  lines.forEach((line) => {
    const row = document.createElement("div");
    row.className = "admin-line-check";

    const identity = document.createElement("span");
    const marker = document.createElement("i");
    marker.className = `admin-line-marker is-${line.name.toLowerCase()}`;
    marker.setAttribute("aria-hidden", "true");
    const name = document.createElement("strong");
    name.textContent = `Linha ${line.name}`;
    identity.append(marker, name);

    const state = document.createElement("span");
    state.className = "admin-line-state";
    state.dataset.status = line.status;
    state.textContent = line.detail || (Number.isFinite(line.totalPredictions)
      ? `${line.predictions} / ${line.totalPredictions} válidas (${line.percentage}%)`
      : line.predictions === 1 ? "1 previsão" : `${line.predictions || 0} previsões`);
    row.append(identity, state);
    list.append(row);
  });

  return list;
}

function configurationRow(label, configured) {
  const row = document.createElement("div");
  const name = document.createElement("span");
  const value = document.createElement("strong");
  name.textContent = label;
  value.textContent = configured ? "Configurado" : "Em falta";
  value.dataset.configured = String(configured);
  row.append(name, value);
  return row;
}

function showDashboard() {
  loginPanel.hidden = true;
  dashboardPanel.hidden = false;
  logoutButton.hidden = false;
  setMessage(loginMessage, "");
}

function showLogin({ preserveMessage = false } = {}) {
  clearTimeout(refreshTimer);
  loginPanel.hidden = false;
  dashboardPanel.hidden = true;
  logoutButton.hidden = true;
  if (!preserveMessage) setMessage(loginMessage, "");
  pinInput.focus();
}

function setLoginLoading(loading) {
  pinInput.disabled = loading;
  loginButton.disabled = loading;
}

function setDashboardLoading(loading) {
  refreshButton.disabled = loading;
  refreshButton.textContent = loading ? "A verificar…" : "Atualizar";
}

function setMessage(element, message, error = false) {
  element.textContent = message;
  element.classList.toggle("is-error", error);
}

function scheduleRefresh() {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(loadHealth, 60_000);
}

function formatDuration(seconds) {
  const minutes = Math.max(1, Math.ceil(Number(seconds || 0) / 60));
  return minutes === 1 ? "1 minuto" : `${minutes} minutos`;
}

checkSession();
