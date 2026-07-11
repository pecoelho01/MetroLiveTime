const LINE_STATUS_URL = "https://app.metrolisboa.pt/status/getLinhas.php";
const LINES = [
  ["Azul", "azul"],
  ["Amarela", "amarela"],
  ["Verde", "verde"],
  ["Vermelha", "vermelha"],
] as const;

function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

function isInterrupted(value: string) {
  return /interromp|interrup|suspend|parad|sem circul|encerr|fora de servico/.test(normalizeText(value));
}

function secretKey() {
  const legacyKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (legacyKey) return legacyKey;

  const secretKeys = Deno.env.get("SUPABASE_SECRET_KEYS");
  if (secretKeys) {
    const parsed = JSON.parse(secretKeys);
    if (parsed.default) return String(parsed.default);
  }

  throw new Error("Supabase server key is unavailable");
}

Deno.serve(async (request) => {
  if (request.method !== "POST" && request.method !== "GET") {
    return Response.json({ error: "method_not_allowed" }, { status: 405 });
  }

  const cronSecret = Deno.env.get("CRON_SECRET");
  const suppliedSecret = request.headers.get("x-cron-secret");
  if (!cronSecret || !suppliedSecret || suppliedSecret !== cronSecret) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  try {
    const statusResponse = await fetch(LINE_STATUS_URL, {
      headers: { accept: "application/json", "user-agent": "MetroLiveTime/1.0" },
      signal: AbortSignal.timeout(12_000),
    });
    if (!statusResponse.ok) throw new Error(`Metro status HTTP ${statusResponse.status}`);

    const payload = await statusResponse.json();
    const status = payload?.resposta;
    if (!status || typeof status !== "object") throw new Error("Metro status payload is invalid");

    const snapshot = LINES.map(([line, key]) => {
      const value = String(status[key] || "").trim();
      if (!value) throw new Error(`Missing status for ${line}`);
      return { line, status: value, interrupted: isInterrupted(value) };
    });

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    if (!supabaseUrl) throw new Error("SUPABASE_URL is unavailable");
    const key = secretKey();
    const observedAt = new Date().toISOString();
    const databaseResponse = await fetch(`${supabaseUrl}/rest/v1/rpc/record_metro_line_snapshot`, {
      method: "POST",
      headers: {
        apikey: key,
        authorization: `Bearer ${key}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ snapshot, observed_at: observedAt }),
    });

    if (!databaseResponse.ok) {
      const details = await databaseResponse.text();
      throw new Error(`Snapshot persistence failed: ${databaseResponse.status} ${details.slice(0, 300)}`);
    }

    return Response.json({ ok: true, observedAt, lines: snapshot });
  } catch (error) {
    console.error("Interruption monitor failed", error);
    return Response.json({ error: "monitor_failed" }, { status: 502 });
  }
});
