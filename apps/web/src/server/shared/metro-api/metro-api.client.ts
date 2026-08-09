import { createHttpError, fetchJson } from "@/server/http";

const METRO_API_BASE_URL =
  "https://api.metrolisboa.pt:8243/estadoServicoML/1.0.1";
const METRO_TOKEN_URL = "https://api.metrolisboa.pt:8243/token";
const TOKEN_EXPIRY_MARGIN_MS = 30_000;

interface MetroAccessToken {
  access_token?: string;
  expires_in?: number;
}

interface CachedAccessToken {
  value: string;
  expiresAt: number;
}

export class MetroApiClient {
  private cachedAccessToken: CachedAccessToken | null = null;

  async get<T = unknown>(path: string): Promise<T> {
    const accessToken = await this.getAccessToken();
    const normalizedPath = path.replace(/^\/+/, "");

    return fetchJson<T>(`${METRO_API_BASE_URL}/${normalizedPath}`, {
      headers: {
        accept: "application/json",
        authorization: `Bearer ${accessToken}`,
      },
    });
  }

  private async getAccessToken(): Promise<string> {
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

export const metroApiClient = new MetroApiClient();
