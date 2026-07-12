const http = require("node:http");
const { readFile } = require("node:fs/promises");
const { extname, join, resolve, sep } = require("node:path");
const { gzip } = require("node:zlib");
const { promisify } = require("node:util");
const {
  getElevatorStatus,
  getExitAddress,
  getGeocode,
  getResolvedWaiting,
  getStatus,
  getStationExits,
  handleError,
  sendJson,
} = require("./lib/metro-api");
const { getInterruptionSummary } = require("./lib/interruption-summary");
const adminAuthHandler = require("./api/admin-auth");
const adminHealthHandler = require("./api/admin-health");

const HOST = process.env.HOST || "127.0.0.1";
const PORT = Number(process.env.PORT || 4173);
const PUBLIC_DIR = join(__dirname, "public");
const gzipAsync = promisify(gzip);

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
};

async function handleApi(req, res, pathname, searchParams) {
  if (pathname === "/api/admin-auth") {
    await adminAuthHandler(req, res);
    return;
  }

  if (pathname === "/api/admin-health") {
    await adminHealthHandler(req, res);
    return;
  }

  if (pathname === "/api/status") {
    sendJson(res, 200, await getStatus(), {
      cacheControl: "public, max-age=15, stale-while-revalidate=30",
    });
    return;
  }

  if (pathname === "/api/interruptions") {
    sendJson(res, 200, await getInterruptionSummary(), {
      cacheControl: "public, max-age=60, stale-while-revalidate=120",
    });
    return;
  }

  if (pathname === "/api/elevators") {
    sendJson(res, 200, await getElevatorStatus(), {
      cacheControl: "public, max-age=60, stale-while-revalidate=300",
    });
    return;
  }

  if (pathname === "/api/waiting/all") {
    sendJson(res, 200, await getResolvedWaiting("ALL"), {
      cacheControl: "public, max-age=5, stale-while-revalidate=10",
    });
    return;
  }

  if (pathname === "/api/geocode") {
    sendJson(res, 200, await getGeocode(
      searchParams.get("q"),
      searchParams.get("network") === "porto" ? "porto" : "lisbon",
    ));
    return;
  }

  if (pathname === "/api/station-exits") {
    sendJson(res, 200, await getStationExits(
      searchParams.get("name"),
      searchParams.get("code"),
      searchParams.get("lat"),
      searchParams.get("lon"),
    ));
    return;
  }

  if (pathname === "/api/exit-address") {
    sendJson(res, 200, await getExitAddress(
      searchParams.get("lat"),
      searchParams.get("lon"),
    ));
    return;
  }

  const stationMatch = pathname.match(/^\/api\/waiting\/([A-Z]{2})$/);
  if (stationMatch) {
    sendJson(res, 200, await getResolvedWaiting(stationMatch[1]), {
      cacheControl: "public, max-age=5, stale-while-revalidate=10",
    });
    return;
  }

  sendJson(res, 404, { error: "not_found" });
}

async function serveStatic(res, pathname, publicDir = PUBLIC_DIR, versioned = false) {
  const rawPath = pathname.replace(/^\/+/, "");
  const requestedPath = pathname === "/"
    ? "index.html"
    : extname(rawPath)
      ? rawPath
      : pageFileForRoute(pathname);
  const filePath = resolve(publicDir, requestedPath);

  if (filePath !== publicDir && !filePath.startsWith(`${publicDir}${sep}`)) {
    sendJson(res, 403, { error: "forbidden" });
    return;
  }

  try {
    const source = await readFile(filePath);
    const contentType = mimeTypes[extname(filePath)] || "application/octet-stream";
    const acceptsGzip = /\bgzip\b/.test(String(res.req.headers["accept-encoding"] || ""));
    const compressible = /^(text\/|application\/(?:json|javascript|manifest\+json))/.test(contentType);
    const shouldCompress = acceptsGzip && compressible && source.length >= 1024;
    const body = shouldCompress ? await gzipAsync(source) : source;
    const isAsset = extname(filePath) && extname(filePath) !== ".html" && pathname !== "/sw.js";
    res.writeHead(200, {
      "cache-control": isAsset
        ? versioned ? "public, max-age=31536000, immutable" : "public, max-age=3600"
        : "no-cache",
      "content-type": mimeTypes[extname(filePath)] || "application/octet-stream",
      ...(shouldCompress ? { "content-encoding": "gzip", vary: "Accept-Encoding" } : {}),
    });
    res.end(body);
  } catch {
    // As rotas da SPA não têm extensão. Assets em falta devem devolver 404,
    // em vez do HTML da aplicação (que produziria erros de sintaxe no browser).
    if (extname(requestedPath)) {
      sendJson(res, 404, { error: "not_found" });
      return;
    }

    const body = await readFile(join(publicDir, "index.html"));
    res.writeHead(200, { "content-type": mimeTypes[".html"] });
    res.end(body);
  }
}

function pageFileForRoute(pathname) {
  if (pathname === "/admin/status") return "pages/admin-status.html";

  const [, network, section] = pathname.split("/");
  if (!["lisboa", "porto"].includes(network)) return "index.html";
  if (!section || section === "estacoes" || section === "stations") return "pages/home.html";

  return {
    viagem: "pages/journey.html",
    journey: "pages/journey.html",
    linhas: "pages/lines.html",
    lines: "pages/lines.html",
    mapa: "pages/map.html",
    map: "pages/map.html",
    sobre: "pages/about.html",
    about: "pages/about.html",
  }[section] || "pages/home.html";
}

function createServer({ publicDir = PUBLIC_DIR } = {}) {
  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, `http://${req.headers.host || HOST}`);

      if (url.pathname.startsWith("/api/")) {
        await handleApi(req, res, url.pathname, url.searchParams);
        return;
      }

      await serveStatic(res, url.pathname, publicDir, url.searchParams.has("v"));
    } catch (error) {
      handleError(res, error);
    }
  });
}

function startServer() {
  const server = createServer();
  server.listen(PORT, HOST, () => {
    console.log(`MetroLiveTime disponível em http://${HOST}:${PORT}`);
  });
  return server;
}

if (require.main === module) startServer();

module.exports = {
  createServer,
  pageFileForRoute,
  startServer,
};
