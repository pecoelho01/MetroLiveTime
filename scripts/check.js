const { readdirSync } = require("node:fs");
const { extname, join } = require("node:path");
const { spawnSync } = require("node:child_process");

const SOURCE_DIRECTORIES = ["api", "lib", "public", "scripts", "test"];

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

console.log(`Sintaxe validada em ${files.length} ficheiros JavaScript.`);
