const { readFileSync, readdirSync } = require("node:fs");
const { extname, join } = require("node:path");
const { spawnSync } = require("node:child_process");

const SOURCE_DIRECTORIES = ["api", "lib", "public", "scripts", "src", "test"];

function javascriptFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return javascriptFiles(path);
    return extname(entry.name) === ".js" ? [path] : [];
  });
}

const files = ["server.js", ...SOURCE_DIRECTORIES.flatMap(javascriptFiles)];

files.forEach((file) => {
  const result = spawnSync(process.execPath, ["--check", file], { stdio: "inherit" });
  if (result.status !== 0) process.exit(result.status || 1);
});

function htmlFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = join(directory, entry.name);
    if (entry.isDirectory()) return htmlFiles(file);
    return extname(entry.name) === ".html" ? [file] : [];
  });
}

const htmlDocuments = htmlFiles("public");

htmlDocuments.forEach((file) => {
  const html = readFileSync(file, "utf8");
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
  const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
  if (duplicateIds.length) {
    throw new Error(`${file}: IDs repetidos: ${[...new Set(duplicateIds)].join(", ")}`);
  }
});

console.log(`Sintaxe validada em ${files.length} ficheiros JavaScript e estrutura verificada em ${htmlDocuments.length} ficheiros HTML.`);
