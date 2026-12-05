import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const JSON_CONTENT_TYPE = "application/json";

/** Junta as medições anexadas pelos testes de fluidez (testInfo.attach) num formato tabular. */
export function perfRowsFromReport(report) {
  return (report.suites ?? []).flatMap((suite) => perfRowsFromSuite(suite));
}

function perfRowsFromSuite(suite) {
  const rowsFromSpecs = (suite.specs ?? []).flatMap((spec) => spec.tests.flatMap((test) => (
    test.results.flatMap((result, attempt) => perfRowsFromResult({ spec, test, result, attempt }))
  )));
  const rowsFromChildSuites = (suite.suites ?? []).flatMap((childSuite) => perfRowsFromSuite(childSuite));
  return [...rowsFromSpecs, ...rowsFromChildSuites];
}

function perfRowsFromResult({ spec, test, result, attempt }) {
  return (result.attachments ?? [])
    .filter((attachment) => attachment.contentType === JSON_CONTENT_TYPE && attachment.body)
    .map((attachment) => ({
      project: test.projectName,
      test: spec.title,
      attempt: attempt + 1,
      status: result.status,
      measurement: attachment.name,
      values: compactJson(Buffer.from(attachment.body, "base64").toString("utf8")),
    }));
}

function compactJson(jsonText) {
  try {
    return JSON.stringify(JSON.parse(jsonText));
  } catch {
    return jsonText;
  }
}

export function formatPerfSummary(rows) {
  if (rows.length === 0) return "## Fluidez\n\nNenhuma medição foi registada.\n";

  const tableRows = rows.map((row) => (
    `| ${row.project} | ${row.test} | ${row.attempt} | ${row.status} | ${row.measurement} | \`${row.values}\` |`
  ));
  return [
    "## Fluidez",
    "",
    "| Projeto | Teste | Tentativa | Estado | Medição | Valores |",
    "| --- | --- | --- | --- | --- | --- |",
    ...tableRows,
    "",
  ].join("\n");
}

function main() {
  const reportPath = process.argv[2];
  if (!reportPath) {
    console.error("Uso: node scripts/summarize-e2e-perf.mjs <relatório JSON do Playwright>");
    process.exitCode = 1;
    return;
  }

  const report = JSON.parse(readFileSync(reportPath, "utf8"));
  process.stdout.write(formatPerfSummary(perfRowsFromReport(report)));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main();
}
