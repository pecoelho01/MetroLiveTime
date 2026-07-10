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

test("serve a aplicação e as rotas da SPA", async () => {
  const home = await fetch(`${baseUrl}/`);
  const stationRoute = await fetch(`${baseUrl}/lisboa/estacoes/alameda`);

  assert.equal(home.status, 200);
  assert.match(home.headers.get("content-type"), /^text\/html/);
  assert.match(await home.text(), /MetroLiveTime/);
  assert.equal(stationRoute.status, 200);
  assert.match(await stationRoute.text(), /id="appShell"/);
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
