import http from "node:http";
import https from "node:https";

export interface ExternalRequestOptions {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
  timeout?: number;
  agent?: http.Agent;
}

export interface TextResponse {
  status: number;
  ok: boolean;
  text: string;
}

export interface HttpError extends Error {
  status: number;
  payload?: unknown;
}

export function requestText(url: string | URL, options: ExternalRequestOptions = {}): Promise<TextResponse> {
  return new Promise((resolve, reject) => {
    const target = new URL(url);
    const transport = target.protocol === "https:" ? https : http;
    const body = options.body || null;
    const timeoutMilliseconds = options.timeout || 10_000;
    const request = transport.request(
      target,
      {
        method: options.method || "GET",
        agent: options.agent,
        headers: {
          ...(options.headers || {}),
          ...(body ? { "content-length": Buffer.byteLength(body) } : {}),
        },
      },
      (response) => {
        let text = "";
        response.setEncoding("utf8");
        response.on("data", (chunk: string) => {
          text += chunk;
        });
        response.on("end", () => {
          clearTimeout(absoluteTimeout);
          const status = response.statusCode || 0;
          resolve({ status, ok: status >= 200 && status < 300, text });
        });
        response.on("error", (error) => {
          clearTimeout(absoluteTimeout);
          reject(error);
        });
      },
    );

    const absoluteTimeout = setTimeout(() => {
      request.destroy(createHttpError("O pedido à fonte externa excedeu o tempo limite.", 504));
    }, timeoutMilliseconds);
    request.on("error", (error) => {
      clearTimeout(absoluteTimeout);
      reject(error);
    });
    if (body) request.write(body);
    request.end();
  });
}

export async function fetchJson<T = unknown>(
  url: string | URL,
  options: ExternalRequestOptions = {},
): Promise<T> {
  const response = await requestText(url, options);
  let payload: unknown;
  try {
    payload = response.text ? JSON.parse(response.text) : null;
  } catch {
    payload = { raw: response.text };
  }

  if (!response.ok) {
    const record = asRecord(payload);
    const message = String(record?.description || record?.message || `HTTP ${response.status}`);
    throw createHttpError(message, response.status, payload);
  }
  return payload as T;
}

export function createHttpError(message: string, status = 500, payload?: unknown): HttpError {
  return Object.assign(new Error(message), { status, payload });
}

export function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

export async function requestJsonRecord(
  request: Request,
  { maximumBytes }: { maximumBytes?: number } = {},
): Promise<Record<string, unknown>> {
  const contentLength = Number(request.headers.get("content-length"));
  if (maximumBytes && Number.isFinite(contentLength) && contentLength > maximumBytes) {
    throw createHttpError("O corpo do pedido é demasiado grande.", 413, {
      error: "request_too_large",
    });
  }

  let requestBody: string;
  try {
    if (!maximumBytes || !request.body) {
      requestBody = await request.text();
    } else {
      const reader = request.body.getReader();
      const decoder = new TextDecoder();
      const chunks: string[] = [];
      let totalBytes = 0;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        totalBytes += value.byteLength;
        if (totalBytes > maximumBytes) {
          await reader.cancel().catch(() => undefined);
          throw createHttpError("O corpo do pedido é demasiado grande.", 413, {
            error: "request_too_large",
          });
        }
        chunks.push(decoder.decode(value, { stream: true }));
      }

      requestBody = chunks.join("") + decoder.decode();
    }
  } catch (error) {
    if (asRecord(error)?.status === 413) throw error;
    throw createHttpError("O corpo do pedido não contém JSON válido.", 400);
  }

  let payload: unknown;
  try {
    payload = JSON.parse(requestBody);
  } catch {
    throw createHttpError("O corpo do pedido não contém JSON válido.", 400);
  }

  const record = asRecord(payload);
  if (!record) {
    throw createHttpError("O corpo do pedido é inválido.", 400);
  }
  return record;
}

export function requestStringField(
  record: Record<string, unknown>,
  field: string,
): string {
  const fieldValue = record[field];
  if (typeof fieldValue !== "string") {
    throw createHttpError("O corpo do pedido é inválido.", 400, {
      error: "invalid_request",
    });
  }
  return fieldValue;
}

export function errorResponse(error: unknown): Response {
  const httpError = error as Partial<HttpError>;
  const status = Number(httpError.status) || 500;
  const payload = asRecord(httpError.payload);
  const body = payload?.error
    ? payload
    : { error: status >= 500 ? "upstream_error" : "invalid_request", message: httpError.message || "Erro inesperado." };
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export function jsonResponse(
  body: unknown,
  { status = 200, cacheControl = "no-store", headers = {} }: {
    status?: number;
    cacheControl?: string;
    headers?: HeadersInit;
  } = {},
): Response {
  const responseHeaders = new Headers(headers);
  responseHeaders.set("Cache-Control", cacheControl);
  return Response.json(body, { status, headers: responseHeaders });
}
