const http = require("node:http");
const https = require("node:https");

function requestText(url, options = {}) {
  return new Promise((resolve, reject) => {
    const target = new URL(url);
    const transport = target.protocol === "https:" ? https : http;
    const body = options.body || null;
    const request = transport.request(
      target,
      {
        method: options.method || "GET",
        headers: {
          ...(options.headers || {}),
          ...(body ? { "content-length": Buffer.byteLength(body) } : {}),
        },
        // A API legada do Metro de Lisboa nem sempre apresenta a cadeia completa.
        rejectUnauthorized: target.hostname !== "api.metrolisboa.pt",
      },
      (response) => {
        let text = "";

        response.setEncoding("utf8");
        response.on("data", (chunk) => {
          text += chunk;
        });
        response.on("end", () => {
          resolve({
            status: response.statusCode || 0,
            ok: response.statusCode >= 200 && response.statusCode < 300,
            text,
          });
        });
      },
    );

    request.on("error", reject);
    request.setTimeout(options.timeout || 10_000, () => {
      request.destroy(createHttpError("O pedido à fonte externa excedeu o tempo limite.", 504));
    });
    if (body) request.write(body);
    request.end();
  });
}

async function fetchJson(url, options = {}) {
  const response = await requestText(url, options);
  let payload = null;

  try {
    payload = response.text ? JSON.parse(response.text) : null;
  } catch {
    payload = { raw: response.text };
  }

  if (!response.ok) {
    const message = payload?.description || payload?.message || `HTTP ${response.status}`;
    throw createHttpError(message, response.status, payload);
  }

  return payload;
}

function createHttpError(message, status, payload) {
  return Object.assign(new Error(message), { status, payload });
}

module.exports = {
  createHttpError,
  fetchJson,
  requestText,
};
