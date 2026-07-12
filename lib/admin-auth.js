const { createHmac, randomBytes, timingSafeEqual } = require("node:crypto");

const COOKIE_NAME = "metro_admin_session";
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const attemptsByClient = new Map();

function adminConfiguration(environment = process.env) {
  const pin = String(environment.ADMIN_STATUS_PIN || "");
  const secret = String(environment.ADMIN_SESSION_SECRET || "");

  if (!/^\d{4}$/.test(pin) || secret.length < 32) {
    return { configured: false, pin: null, secret: null };
  }

  return { configured: true, pin, secret };
}

function authenticatePin(candidate, configuration = adminConfiguration()) {
  if (!configuration.configured || !/^\d{4}$/.test(String(candidate || ""))) return false;
  return timingSafeEqual(Buffer.from(String(candidate)), Buffer.from(configuration.pin));
}

function createSessionCookie(configuration = adminConfiguration(), now = Date.now()) {
  if (!configuration.configured) throw configurationError();

  const expiresAt = now + SESSION_DURATION_MS;
  const nonce = randomBytes(18).toString("base64url");
  const payload = `${expiresAt}.${nonce}`;
  const signature = sign(payload, configuration.secret);
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";

  return `${COOKIE_NAME}=${payload}.${signature}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${Math.floor(SESSION_DURATION_MS / 1000)}${secure}`;
}

function clearSessionCookie() {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure}`;
}

function hasValidSession(req, configuration = adminConfiguration(), now = Date.now()) {
  if (!configuration.configured) return false;

  const value = parseCookies(req.headers?.cookie || "")[COOKIE_NAME];
  const match = String(value || "").match(/^(\d+)\.([A-Za-z0-9_-]+)\.([a-f0-9]{64})$/);
  if (!match || Number(match[1]) <= now) return false;

  const payload = `${match[1]}.${match[2]}`;
  const expected = Buffer.from(sign(payload, configuration.secret));
  const received = Buffer.from(match[3]);
  return expected.length === received.length && timingSafeEqual(expected, received);
}

function clientAttemptState(req, now = Date.now()) {
  cleanExpiredAttempts(now);
  const key = clientIdentifier(req);
  const state = attemptsByClient.get(key);

  if (!state || now >= state.resetAt) {
    attemptsByClient.delete(key);
    return { key, remaining: MAX_ATTEMPTS, retryAfter: 0 };
  }

  return {
    key,
    remaining: Math.max(0, MAX_ATTEMPTS - state.count),
    retryAfter: state.count >= MAX_ATTEMPTS ? Math.ceil((state.resetAt - now) / 1000) : 0,
  };
}

function recordFailedAttempt(req, now = Date.now()) {
  const { key } = clientAttemptState(req, now);
  const current = attemptsByClient.get(key);
  const state = current && now < current.resetAt
    ? { count: current.count + 1, resetAt: current.resetAt }
    : { count: 1, resetAt: now + ATTEMPT_WINDOW_MS };
  attemptsByClient.set(key, state);
  return clientAttemptState(req, now);
}

function clearFailedAttempts(req) {
  attemptsByClient.delete(clientIdentifier(req));
}

function parseCookies(header) {
  return String(header || "").split(";").reduce((cookies, part) => {
    const separator = part.indexOf("=");
    if (separator < 0) return cookies;
    const name = part.slice(0, separator).trim();
    const value = part.slice(separator + 1).trim();
    if (name) cookies[name] = value;
    return cookies;
  }, {});
}

function clientIdentifier(req) {
  const forwarded = String(req.headers?.["x-forwarded-for"] || "").split(",")[0].trim();
  return forwarded || req.socket?.remoteAddress || "unknown";
}

function cleanExpiredAttempts(now) {
  if (attemptsByClient.size < 1000) return;
  for (const [key, state] of attemptsByClient) {
    if (now >= state.resetAt) attemptsByClient.delete(key);
  }
}

function sign(payload, secret) {
  return createHmac("sha256", secret).update(payload).digest("hex");
}

function configurationError() {
  return Object.assign(new Error("O acesso administrativo não está configurado."), {
    status: 503,
    payload: { error: "admin_not_configured" },
  });
}

module.exports = {
  adminConfiguration,
  authenticatePin,
  clearFailedAttempts,
  clearSessionCookie,
  clientAttemptState,
  configurationError,
  createSessionCookie,
  hasValidSession,
  parseCookies,
  recordFailedAttempt,
};
