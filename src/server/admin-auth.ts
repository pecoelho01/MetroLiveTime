import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { createHttpError } from "@/server/http";

export const ADMIN_COOKIE_NAME = "metro_admin_session";
const SESSION_DURATION_MS = 8 * 60 * 60 * 1_000;
const ATTEMPT_WINDOW_MS = 15 * 60 * 1_000;
const MAX_ATTEMPTS = 5;

interface AdminConfiguration {
  configured: boolean;
  pin: string | null;
  secret: string | null;
}

interface AttemptState {
  count: number;
  resetAt: number;
}

const attemptsByClient = new Map<string, AttemptState>();

export function adminConfiguration(environment: NodeJS.ProcessEnv = process.env): AdminConfiguration {
  const pin = String(environment.ADMIN_STATUS_PIN || "");
  const secret = String(environment.ADMIN_SESSION_SECRET || "");
  return /^\d{4}$/.test(pin) && secret.length >= 32
    ? { configured: true, pin, secret }
    : { configured: false, pin: null, secret: null };
}

export function authenticatePin(
  candidate: unknown,
  configuration = adminConfiguration(),
): boolean {
  if (!configuration.configured || !configuration.pin || !/^\d{4}$/.test(String(candidate || ""))) return false;
  return timingSafeEqual(Buffer.from(String(candidate)), Buffer.from(configuration.pin));
}

export function createSessionCookie(
  configuration = adminConfiguration(),
  now = Date.now(),
): string {
  if (!configuration.configured || !configuration.secret) throw configurationError();
  const expiresAt = now + SESSION_DURATION_MS;
  const payload = `${expiresAt}.${randomBytes(18).toString("base64url")}`;
  const signature = sign(payload, configuration.secret);

  return createCookieValue(
    `${payload}.${signature}`,
    SESSION_DURATION_MS / 1_000,
  );
}

export function clearSessionCookie(): string {
  return createCookieValue("", 0);
}

export function hasValidSession(
  request: Request,
  configuration = adminConfiguration(),
  now = Date.now(),
): boolean {
  if (!configuration.configured || !configuration.secret) return false;
  const value = parseCookies(request.headers.get("cookie") || "")[ADMIN_COOKIE_NAME];
  const match = String(value || "").match(/^(\d+)\.([A-Za-z0-9_-]+)\.([a-f0-9]{64})$/);
  if (!match || Number(match[1]) <= now) return false;

  const expected = Buffer.from(sign(`${match[1]}.${match[2]}`, configuration.secret));
  const received = Buffer.from(match[3]);
  return expected.length === received.length && timingSafeEqual(expected, received);
}

export function clientAttemptState(request: Request, now = Date.now()) {
  cleanExpiredAttempts(now);
  const key = clientIdentifier(request);
  const state = attemptsByClient.get(key);
  if (!state || now >= state.resetAt) {
    attemptsByClient.delete(key);
    return { key, remaining: MAX_ATTEMPTS, retryAfter: 0 };
  }
  return {
    key,
    remaining: Math.max(0, MAX_ATTEMPTS - state.count),
    retryAfter: state.count >= MAX_ATTEMPTS ? Math.ceil((state.resetAt - now) / 1_000) : 0,
  };
}

export function recordFailedAttempt(request: Request, now = Date.now()) {
  const { key } = clientAttemptState(request, now);
  const current = attemptsByClient.get(key);
  attemptsByClient.set(key, current && now < current.resetAt
    ? { count: current.count + 1, resetAt: current.resetAt }
    : { count: 1, resetAt: now + ATTEMPT_WINDOW_MS });
  return clientAttemptState(request, now);
}

export function clearFailedAttempts(request: Request) {
  attemptsByClient.delete(clientIdentifier(request));
}

export function parseCookies(header: string): Record<string, string> {
  return header.split(";").reduce<Record<string, string>>((cookies, part) => {
    const separator = part.indexOf("=");
    if (separator < 0) return cookies;
    const name = part.slice(0, separator).trim();
    if (name) cookies[name] = part.slice(separator + 1).trim();
    return cookies;
  }, {});
}

function clientIdentifier(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0].trim()
    || request.headers.get("x-real-ip")
    || "unknown";
}

function cleanExpiredAttempts(now: number) {
  if (attemptsByClient.size < 1_000) return;
  for (const [key, state] of attemptsByClient) {
    if (now >= state.resetAt) attemptsByClient.delete(key);
  }
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("hex");
}

function createCookieValue(value: string, maxAgeSeconds: number): string {
  const attributes = [
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (process.env.NODE_ENV === "production") {
    attributes.push("Secure");
  }

  return `${ADMIN_COOKIE_NAME}=${value}; ${attributes.join("; ")}`;
}

export function configurationError() {
  return createHttpError(
    "O acesso administrativo não está configurado.",
    503,
    { error: "admin_not_configured" },
  );
}
