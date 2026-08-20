#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const agentLabel = "pt.metrolivetime.worktree-audit";
const userId = process.getuid();

function run(command, argumentsList) {
  return spawnSync(command, argumentsList, {
    encoding: "utf8",
  });
}

function escapeXml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

const repositoryResult = run("git", ["rev-parse", "--show-toplevel"]);
if (repositoryResult.status !== 0) {
  console.error("Erro: executa este comando dentro do repositório MetroLiveTime.");
  process.exit(1);
}

const repositoryPath = repositoryResult.stdout.trim();
const cleanupScriptPath = join(repositoryPath, "scripts", "worktree-cleanup.mjs");
const launchAgentsDirectory = join(homedir(), "Library", "LaunchAgents");
const logsDirectory = join(homedir(), "Library", "Logs", "MetroLiveTime");
const launchAgentPath = join(launchAgentsDirectory, `${agentLabel}.plist`);
const standardOutputPath = join(logsDirectory, "worktree-audit.log");
const standardErrorPath = join(logsDirectory, "worktree-audit-error.log");

const launchAgent = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>${agentLabel}</string>
  <key>ProgramArguments</key>
  <array>
    <string>${escapeXml(process.execPath)}</string>
    <string>${escapeXml(cleanupScriptPath)}</string>
    <string>--max-age-days</string>
    <string>30</string>
  </array>
  <key>WorkingDirectory</key>
  <string>${escapeXml(repositoryPath)}</string>
  <key>StartCalendarInterval</key>
  <dict>
    <key>Weekday</key>
    <integer>1</integer>
    <key>Hour</key>
    <integer>10</integer>
    <key>Minute</key>
    <integer>0</integer>
  </dict>
  <key>StandardOutPath</key>
  <string>${escapeXml(standardOutputPath)}</string>
  <key>StandardErrorPath</key>
  <string>${escapeXml(standardErrorPath)}</string>
</dict>
</plist>
`;

if (process.argv.includes("--print-plist")) {
  process.stdout.write(launchAgent);
  process.exit(0);
}

mkdirSync(launchAgentsDirectory, { recursive: true });
mkdirSync(logsDirectory, { recursive: true });
writeFileSync(launchAgentPath, launchAgent, { mode: 0o644 });

run("launchctl", ["bootout", `gui/${userId}`, launchAgentPath]);
const bootstrapResult = run("launchctl", ["bootstrap", `gui/${userId}`, launchAgentPath]);
if (bootstrapResult.status !== 0) {
  console.error(bootstrapResult.stderr.trim());
  console.error(`O ficheiro foi criado, mas não foi possível ativá-lo: ${launchAgentPath}`);
  process.exit(1);
}

console.log(`Auditoria semanal instalada: ${launchAgentPath}`);
console.log("Execução: domingo às 10:00, apenas em modo de simulação.");
console.log(`Relatório: ${standardOutputPath}`);
