const {
  adminConfiguration,
  authenticatePin,
  clearFailedAttempts,
  clearSessionCookie,
  clientAttemptState,
  configurationError,
  createSessionCookie,
  hasValidSession,
  recordFailedAttempt,
} = require("../lib/admin-auth");
const { handleError, sendJson } = require("../lib/http-response");

module.exports = async function handler(req, res) {
  try {
    const configuration = adminConfiguration();
    if (!configuration.configured) throw configurationError();

    if (req.method === "GET") {
      sendJson(res, 200, { authenticated: hasValidSession(req, configuration) });
      return;
    }

    if (req.method === "DELETE") {
      res.setHeader("set-cookie", clearSessionCookie());
      sendJson(res, 200, { authenticated: false });
      return;
    }

    if (req.method !== "POST") {
      res.setHeader("allow", "GET, POST, DELETE");
      sendJson(res, 405, { error: "method_not_allowed" });
      return;
    }

    const attempt = clientAttemptState(req);
    if (attempt.retryAfter) {
      res.setHeader("retry-after", String(attempt.retryAfter));
      sendJson(res, 429, { error: "too_many_attempts", retryAfter: attempt.retryAfter });
      return;
    }

    const body = await readJsonBody(req);
    if (!authenticatePin(body.pin, configuration)) {
      const failed = recordFailedAttempt(req);
      if (failed.retryAfter) res.setHeader("retry-after", String(failed.retryAfter));
      sendJson(res, 401, {
        error: "invalid_pin",
        remainingAttempts: failed.remaining,
        retryAfter: failed.retryAfter,
      });
      return;
    }

    clearFailedAttempts(req);
    res.setHeader("set-cookie", createSessionCookie(configuration));
    sendJson(res, 200, { authenticated: true });
  } catch (error) {
    handleError(res, error);
  }
};

async function readJsonBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") return parseJson(req.body);

  let source = "";
  for await (const chunk of req) {
    source += chunk;
    if (source.length > 1024) {
      throw Object.assign(new Error("Pedido demasiado grande."), { status: 413 });
    }
  }
  return parseJson(source);
}

function parseJson(source) {
  try {
    return source ? JSON.parse(source) : {};
  } catch {
    throw Object.assign(new Error("Pedido JSON inválido."), { status: 400 });
  }
}

module.exports.readJsonBody = readJsonBody;
