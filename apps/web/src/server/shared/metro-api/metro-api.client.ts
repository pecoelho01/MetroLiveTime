import https from "node:https";
import { createHttpError, fetchJson } from "@/server/http";

const METRO_API_BASE_URL =
  "https://api.metrolisboa.pt:8243/estadoServicoML/1.0.1";
const METRO_TOKEN_URL = "https://api.metrolisboa.pt:8243/token";
const TOKEN_EXPIRY_MARGIN_MS = 30_000;
// A API do Metro não envia a cadeia completa; mantém esta exceção limitada a este host.
const metroHttpsAgent = new https.Agent({
  rejectUnauthorized: false,
});

interface MetroAccessToken {
  access_token?: string;
  expires_in?: number;
}

interface CachedAccessToken {
  value: string;
  expiresAt: number;
}

interface MetroApiRequestOptions {
  timeout?: number;
}

export class MetroApiClient {
  private cachedAccessToken: CachedAccessToken | null = null;

  async get<T = unknown>(
    path: string,
    options: MetroApiRequestOptions = {},
  ): Promise<T> {
    const deadline = options.timeout
      ? Date.now() + options.timeout
      : null;
    const accessToken = await this.getAccessToken(remainingTimeout(deadline));
    const normalizedPath = path.replace(/^\/+/, "");

    return fetchJson<T>(`${METRO_API_BASE_URL}/${normalizedPath}`, {
      headers: {
        accept: "application/json",
        authorization: `Bearer ${accessToken}`,
      },
      timeout: remainingTimeout(deadline),
      agent: metroHttpsAgent,
    });
  }

  private async getAccessToken(timeout?: number): Promise<string> {
    if (process.env.METRO_API_TOKEN) {
      return process.env.METRO_API_TOKEN;
    }

    if (
      !process.env.METRO_CONSUMER_KEY
      || !process.env.METRO_CONSUMER_SECRET
    ) {
      throw createHttpError(
        "Define as credenciais do Metro para consultar os tempos reais.",
        503,
        { error: "missing_credentials" },
      );
    }

    if (
      this.cachedAccessToken
      && Date.now()
        < this.cachedAccessToken.expiresAt - TOKEN_EXPIRY_MARGIN_MS
    ) {
      return this.cachedAccessToken.value;
    }

    const credentials = Buffer
      .from(
        `${process.env.METRO_CONSUMER_KEY}:${process.env.METRO_CONSUMER_SECRET}`,
      )
      .toString("base64");
    const token = await fetchJson<MetroAccessToken>(METRO_TOKEN_URL, {
      method: "POST",
      headers: {
        accept: "application/json",
        authorization: `Basic ${credentials}`,
        "content-type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
      timeout,
      agent: metroHttpsAgent,
    });

    if (!token.access_token) {
      throw createHttpError(
        "A API do Metro não devolveu access_token.",
        502,
        token,
      );
    }

    this.cachedAccessToken = {
      value: token.access_token,
      expiresAt: Date.now() + Number(token.expires_in || 3_600) * 1_000,
    };

    return this.cachedAccessToken.value;
  }
}

function remainingTimeout(deadline: number | null): number | undefined {
  if (deadline === null) {
    return undefined;
  }

  const remainingMilliseconds = deadline - Date.now();
  if (remainingMilliseconds <= 0) {
    throw createHttpError("O pedido à API do Metro excedeu o tempo limite.", 504);
  }

  return remainingMilliseconds;
}

export const metroApiClient = new MetroApiClient();
