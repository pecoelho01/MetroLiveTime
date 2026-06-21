const http = require("node:http");
const { readFile } = require("node:fs/promises");
const { extname, join, normalize } = require("node:path");
const {
  getDestinations,
  getElevatorStatus,
  getExitAddress,
  getGeocode,
  getIntervals,
  getStatus,
  getStationExits,
  getWaiting,
  handleError,
  sendJson,
} = require("./lib/metro-api");

const HOST = process.env.HOST || "127.0.0.1";
const PORT = Number(process.env.PORT || 4173);
const PUBLIC_DIR = join(__dirname, "public");

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
};

async function handleApi(req, res, pathname, searchParams) {
  if (pathname === "/api/status") {
    sendJson(res, 200, await getStatus());
    return;
  }

  if (pathname === "/api/elevators") {
    sendJson(res, 200, await getElevatorStatus());
    return;
  }

  if (pathname === "/api/waiting/all") {
    sendJson(res, 200, await getWaiting("all"));
    return;
  }

  if (pathname === "/api/destinations") {
    sendJson(res, 200, await getDestinations());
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
    sendJson(res, 200, await getWaiting(stationMatch[1]));
    return;
  }

  const intervalMatch = pathname.match(/^\/api\/intervals\/(Amarela|Azul|Verde|Vermelha)\/([SF])\/?$/);
  if (intervalMatch) {
    const [, line, dayType] = intervalMatch;
    sendJson(res, 200, await getIntervals(line, dayType));
    return;
  }

  sendJson(res, 404, { error: "not_found" });
}

async function serveStatic(req, res, pathname) {
  const safePath = normalize(pathname === "/" ? "/index.html" : pathname).replace(/^(\.\.[/\\])+/, "");
  const filePath = join(PUBLIC_DIR, safePath);

  if (!filePath.startsWith(PUBLIC_DIR)) {
    sendJson(res, 403, { error: "forbidden" });
    return;
  }

  try {
    const body = await readFile(filePath);
    res.writeHead(200, {
      "content-type": mimeTypes[extname(filePath)] || "application/octet-stream",
    });
    res.end(body);
  } catch {
    const body = await readFile(join(PUBLIC_DIR, "index.html"));
    res.writeHead(200, { "content-type": mimeTypes[".html"] });
    res.end(body);
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);

    if (url.pathname.startsWith("/api/")) {
      await handleApi(req, res, url.pathname, url.searchParams);
      return;
    }

    await serveStatic(req, res, url.pathname);
  } catch (error) {
    handleError(res, error);
  }
});

server.listen(PORT, HOST, () => {
  console.log(`MetroLiveTime disponível em http://${HOST}:${PORT}`);
});
