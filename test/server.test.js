const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const { createServer } = require("../server");

let baseUrl;
let server;

before(async () => {
  server = createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test("serve a escolha de rede e as rotas da aplicação", async () => {
  const home = await fetch(`${baseUrl}/`);
  const stationRoute = await fetch(`${baseUrl}/lisboa/estacoes/alameda`);

  assert.equal(home.status, 200);
  assert.match(home.headers.get("content-type"), /^text\/html/);
  assert.match(await home.text(), /MetroLiveTime/);
  assert.equal(stationRoute.status, 200);
  assert.match(await stationRoute.text(), /id="appShell"/);
});

test("serve um documento HTML próprio para cada separador", async () => {
  const pages = [
    ["/lisboa", 'data-page="homeView"'],
    ["/lisboa/viagem", 'data-page="journeyView"'],
    ["/porto/linhas", 'data-page="linesView"'],
    ["/lisboa/mapa", 'data-page="mapView"'],
    ["/porto/sobre", 'data-page="aboutView"'],
    ["/admin/status", 'class="admin-page"'],
  ];

  for (const [path, marker] of pages) {
    const response = await fetch(`${baseUrl}${path}`);
    const html = await response.text();

    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type"), /^text\/html/);
    assert.ok(html.includes(marker), `${path} deve carregar ${marker}`);
  }
});

test("comprime e mantém em cache os assets versionados", async () => {
  const asset = await fetch(`${baseUrl}/css/components.css?v=teste`, {
    headers: { "accept-encoding": "gzip" },
  });
  const page = await fetch(`${baseUrl}/lisboa`);
  const serviceWorker = await fetch(`${baseUrl}/sw.js`);

  assert.equal(asset.status, 200);
  assert.equal(asset.headers.get("content-encoding"), "gzip");
  assert.equal(asset.headers.get("cache-control"), "public, max-age=31536000, immutable");
  assert.equal(page.headers.get("cache-control"), "no-cache");
  assert.equal(serviceWorker.headers.get("cache-control"), "no-cache");
});

test("carrega apenas as funcionalidades necessárias em cada página", async () => {
  const aboutHtml = await (await fetch(`${baseUrl}/porto/sobre`)).text();
  const journeyHtml = await (await fetch(`${baseUrl}/lisboa/viagem`)).text();
  const mapHtml = await (await fetch(`${baseUrl}/lisboa/mapa`)).text();

  assert.match(aboutHtml, /\/js\/features\/status\.js/);
  assert.doesNotMatch(aboutHtml, /\/js\/features\/(departures|journey|map)\.js/);
  assert.match(journeyHtml, /\/js\/features\/journey\.js/);
  assert.doesNotMatch(journeyHtml, /\/js\/features\/map\.js/);
  assert.match(mapHtml, /\/js\/features\/map\.js/);
  assert.doesNotMatch(mapHtml, /\/js\/features\/journey\.js/);
});

test("não devolve HTML quando falta um asset", async () => {
  const response = await fetch(`${baseUrl}/missing-script.js`);

  assert.equal(response.status, 404);
  assert.match(response.headers.get("content-type"), /^application\/json/);
  assert.deepEqual(await response.json(), { error: "not_found" });
});

test("valida códigos de estação antes de chamar a API externa", async () => {
  const response = await fetch(`${baseUrl}/api/waiting/INVALID`);

  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { error: "not_found" });
});

test("devolve 404 para endpoints inexistentes", async () => {
  const response = await fetch(`${baseUrl}/api/unknown`);

  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { error: "not_found" });
});

test("protege os diagnósticos administrativos sem sessão", async () => {
  const response = await fetch(`${baseUrl}/api/admin-health`);

  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), { error: "authentication_required" });
});

test("cria uma sessão administrativa apenas com o PIN correto", async () => {
  const previousPin = process.env.ADMIN_STATUS_PIN;
  const previousSecret = process.env.ADMIN_SESSION_SECRET;
  process.env.ADMIN_STATUS_PIN = "4826";
  process.env.ADMIN_SESSION_SECRET = "segredo-de-integracao-com-mais-de-trinta-e-dois-carateres";

  try {
    const login = await fetch(`${baseUrl}/api/admin-auth`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ pin: "4826" }),
    });
    const cookie = login.headers.get("set-cookie").split(";")[0];
    const session = await fetch(`${baseUrl}/api/admin-auth`, { headers: { cookie } });

    assert.equal(login.status, 200);
    assert.deepEqual(await login.json(), { authenticated: true });
    assert.equal(session.status, 200);
    assert.deepEqual(await session.json(), { authenticated: true });
  } finally {
    restoreEnvironmentVariable("ADMIN_STATUS_PIN", previousPin);
    restoreEnvironmentVariable("ADMIN_SESSION_SECRET", previousSecret);
  }
});

function restoreEnvironmentVariable(name, value) {
  if (value === undefined) delete process.env[name];
  else process.env[name] = value;
}
