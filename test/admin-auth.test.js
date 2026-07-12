const assert = require("node:assert/strict");
const test = require("node:test");
const {
  adminConfiguration,
  authenticatePin,
  createSessionCookie,
  hasValidSession,
} = require("../lib/admin-auth");

const environment = {
  ADMIN_STATUS_PIN: "4826",
  ADMIN_SESSION_SECRET: "segredo-de-teste-com-mais-de-trinta-e-dois-carateres",
};

test("exige um PIN de quatro dígitos e um segredo de sessão forte", () => {
  assert.equal(adminConfiguration(environment).configured, true);
  assert.equal(adminConfiguration({ ...environment, ADMIN_STATUS_PIN: "123" }).configured, false);
  assert.equal(adminConfiguration({ ...environment, ADMIN_SESSION_SECRET: "curto" }).configured, false);
});

test("compara o PIN e rejeita valores com formato diferente", () => {
  const configuration = adminConfiguration(environment);

  assert.equal(authenticatePin("4826", configuration), true);
  assert.equal(authenticatePin("4827", configuration), false);
  assert.equal(authenticatePin("48a6", configuration), false);
});

test("cria uma sessão assinada que expira", () => {
  const configuration = adminConfiguration(environment);
  const now = Date.UTC(2026, 6, 12, 12, 0, 0);
  const cookie = createSessionCookie(configuration, now);
  const request = { headers: { cookie: cookie.split(";")[0] } };

  assert.equal(hasValidSession(request, configuration, now + 1000), true);
  assert.equal(hasValidSession(request, configuration, now + 9 * 60 * 60 * 1000), false);
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Strict/);
});

test("rejeita uma sessão adulterada", () => {
  const configuration = adminConfiguration(environment);
  const cookie = createSessionCookie(configuration).split(";")[0];
  const request = { headers: { cookie: `${cookie}alterado` } };

  assert.equal(hasValidSession(request, configuration), false);
});
