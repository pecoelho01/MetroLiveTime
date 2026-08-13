import { constants, copyFile } from "node:fs/promises";

const environmentFiles = [
  ["apps/web/.env.example", "apps/web/.env.local"],
  ["apps/mobile/.env.example", "apps/mobile/.env"],
];

for (const [examplePath, environmentPath] of environmentFiles) {
  try {
    await copyFile(examplePath, environmentPath, constants.COPYFILE_EXCL);
    console.log(`Criado ${environmentPath} a partir de ${examplePath}.`);
  } catch (error) {
    if (error.code === "EEXIST") {
      console.log(`Mantido ${environmentPath} existente.`);
      continue;
    }

    throw error;
  }
}
