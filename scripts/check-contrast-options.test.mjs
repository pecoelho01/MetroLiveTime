import assert from "node:assert/strict";
import test from "node:test";
import { DEFAULT_BASE_URL, DEFAULT_PAGES, parseCheckContrastOptions } from "./check-contrast-options.mjs";

test("usa os valores por defeito sem argumentos", () => {
  const options = parseCheckContrastOptions([]);
  assert.equal(options.help, false);
  assert.equal(options.baseUrl, DEFAULT_BASE_URL);
  assert.deepEqual(options.pages, DEFAULT_PAGES);
  assert.deepEqual(options.themes, ["light", "dark"]);
  assert.deepEqual(options.viewports, [
    { width: 320, height: 568 },
    { width: 390, height: 844 },
    { width: 1280, height: 800 },
  ]);
});

test("lê listas separadas por vírgulas e remove espaços", () => {
  const options = parseCheckContrastOptions([
    "--viewports",
    "390x844, 1280x800",
    "--pages",
    "/lisboa/mapa,/porto/linhas",
    "--themes",
    "dark",
    "--base-url",
    "http://localhost:3123",
  ]);
  assert.deepEqual(options.viewports, [{ width: 390, height: 844 }, { width: 1280, height: 800 }]);
  assert.deepEqual(options.pages, ["/lisboa/mapa", "/porto/linhas"]);
  assert.deepEqual(options.themes, ["dark"]);
  assert.equal(options.baseUrl, "http://localhost:3123");
});

test("devolve help sem validar o resto", () => {
  assert.equal(parseCheckContrastOptions(["--help", "--foo"]).help, true);
});

test("rejeita valores inválidos com mensagens claras", () => {
  assert.throws(() => parseCheckContrastOptions(["--viewports", "390by844"]), /Viewport inválido/);
  assert.throws(() => parseCheckContrastOptions(["--themes", "sepia"]), /Tema desconhecido/);
  assert.throws(() => parseCheckContrastOptions(["--base-url", "ftp://localhost"]), /--base-url inválido/);
  assert.throws(() => parseCheckContrastOptions(["--base-url", "localhost:3000"]), /--base-url inválido/);
  assert.throws(() => parseCheckContrastOptions(["--foo", "x"]), /Opção desconhecida/);
});

test("exige valor nas opções que o recebem", () => {
  for (const option of ["--base-url", "--pages", "--viewports", "--themes"]) {
    assert.throws(() => parseCheckContrastOptions([option]), /precisa de um valor/, option);
    assert.throws(() => parseCheckContrastOptions([option, "--help"]), /precisa de um valor/, option);
  }
});
