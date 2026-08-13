interface RateLimitEntry {
  count: number;
  expiresAt: number;
}

interface RateLimitResult {
  allowed: boolean;
  retryAfter: number;
}

const MAX_TRACKED_CLIENTS = 1_000;
const rateLimitEntries = new Map<string, RateLimitEntry>();

export function consumeRequestLimit(
  scope: string,
  clientIdentifier: string,
  maximumRequests: number,
  windowMilliseconds: number,
  now = Date.now(),
): RateLimitResult {
  const key = `${scope}:${clientIdentifier}`;
  const currentEntry = rateLimitEntries.get(key);

  if (!currentEntry || currentEntry.expiresAt <= now) {
    removeExpiredEntries(now);
    if (rateLimitEntries.size >= MAX_TRACKED_CLIENTS) {
      return {
        allowed: false,
        retryAfter: retryAfterForCapacity(now),
      };
    }
    rateLimitEntries.set(key, {
      count: 1,
      expiresAt: now + windowMilliseconds,
    });
    return { allowed: true, retryAfter: 0 };
  }

  if (currentEntry.count >= maximumRequests) {
    return {
      allowed: false,
      retryAfter: Math.max(1, Math.ceil((currentEntry.expiresAt - now) / 1_000)),
    };
  }

  currentEntry.count += 1;
  return { allowed: true, retryAfter: 0 };
}

export function requestClientIdentifier(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0].trim()
    || request.headers.get("x-real-ip")?.trim()
    || "unknown";
}

export function validateSameOriginRequest(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin && process.env.NODE_ENV !== "production") {
    return;
  }

  let originHost = "";
  try {
    originHost = origin ? new URL(origin).host : "";
  } catch {
    originHost = "";
  }

  if (!originHost || originHost !== new URL(request.url).host) {
    throw Object.assign(new Error("Origem do pedido inválida."), { status: 403 });
  }
}

function removeExpiredEntries(now: number) {
  for (const [key, entry] of rateLimitEntries) {
    if (entry.expiresAt <= now) {
      rateLimitEntries.delete(key);
    }
  }
}

function retryAfterForCapacity(now: number): number {
  let earliestExpiry = Number.POSITIVE_INFINITY;
  for (const entry of rateLimitEntries.values()) {
    earliestExpiry = Math.min(earliestExpiry, entry.expiresAt);
  }

  return Number.isFinite(earliestExpiry)
    ? Math.max(1, Math.ceil((earliestExpiry - now) / 1_000))
    : 1;
}
