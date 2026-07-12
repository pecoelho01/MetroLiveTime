const { createHash } = require("node:crypto");
const {
  cpSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} = require("node:fs");
const { basename, dirname, extname, join, relative } = require("node:path");

const ROOT_DIR = join(__dirname, "..");
const SOURCE_DIR = join(ROOT_DIR, "src");
const PUBLIC_DIR = join(ROOT_DIR, "public");

const pageDefinitions = {
  "about.html": { pageId: "aboutView" },
  "admin-status.html": {
    pageId: "adminStatus",
    styles: ["admin"],
    headMeta: '    <meta name="robots" content="noindex, nofollow, noarchive" />',
  },
  "home.html": { pageId: "homeView" },
  "index.html": { pageId: "networkChoice" },
  "journey.html": { pageId: "journeyView", styles: ["journey"] },
  "lines.html": { pageId: "linesView" },
  "map.html": { pageId: "mapView", styles: ["map"] },
};

const navigationTokens = {
  aboutView: "ABOUT",
  homeView: "HOME",
  journeyView: "JOURNEY",
  linesView: "LINES",
  mapView: "MAP",
};

function filesIn(directory) {
  return readdirSync(directory, { withFileTypes: true })
    .flatMap((entry) => {
      const path = join(directory, entry.name);
      return entry.isDirectory() ? filesIn(path) : [path];
    })
    .sort();
}

function sourceBuildId() {
  const hash = createHash("sha256");
  filesIn(SOURCE_DIR).forEach((file) => {
    hash.update(relative(SOURCE_DIR, file));
    hash.update(readFileSync(file));
  });
  return hash.digest("hex").slice(0, 10);
}

function replaceTokens(template, tokens) {
  return Object.entries(tokens).reduce((result, [key, value]) => {
    return result.replaceAll(`{{${key}}}`, value);
  }, template);
}

function expandIncludes(template) {
  return template.replace(/<!-- include: ([^ ]+) -->/g, (_, includePath) => {
    const partial = readFileSync(join(SOURCE_DIR, includePath), "utf8");
    return expandIncludes(partial.trimEnd());
  });
}

function stylesForPage(definition, buildId) {
  const paths = [
    "/css/foundation.css",
    "/css/components.css",
    ...(definition.styles || []).map((name) => `/css/${name}.css`),
    "/css/content.css",
    "/css/responsive.css",
    "/css/refinements.css",
  ];

  return paths
    .map((path) => `    <link rel="stylesheet" href="${path}?v=${buildId}" />`)
    .join("\n");
}

function renderPage(sourceFile, definition, buildId) {
  const source = readFileSync(sourceFile, "utf8");
  const title = source.match(/<!-- page-title: (.+) -->/)?.[1] || "MetroLiveTime";
  const activeNavigation = navigationTokens[definition.pageId];
  const tokens = {
    ABOUT_ACTIVE: activeNavigation === "ABOUT" ? " active" : "",
    ABOUT_CURRENT: activeNavigation === "ABOUT" ? ' aria-current="page"' : "",
    BUILD_ID: buildId,
    HEAD_META: definition.headMeta || "",
    HOME_ACTIVE: activeNavigation === "HOME" ? " active" : "",
    HOME_CURRENT: activeNavigation === "HOME" ? ' aria-current="page"' : "",
    JOURNEY_ACTIVE: activeNavigation === "JOURNEY" ? " active" : "",
    JOURNEY_CURRENT: activeNavigation === "JOURNEY" ? ' aria-current="page"' : "",
    LINES_ACTIVE: activeNavigation === "LINES" ? " active" : "",
    LINES_CURRENT: activeNavigation === "LINES" ? ' aria-current="page"' : "",
    MAP_ACTIVE: activeNavigation === "MAP" ? " active" : "",
    MAP_CURRENT: activeNavigation === "MAP" ? ' aria-current="page"' : "",
    PAGE_STYLES: stylesForPage(definition, buildId),
    TITLE: title,
  };

  const result = replaceTokens(expandIncludes(source.replace(/<!-- page-title: .+ -->\n?/, "")), tokens);
  if (result.includes("{{") || result.includes("<!-- include:")) {
    throw new Error(`Página gerada com tokens por resolver: ${basename(sourceFile)}`);
  }
  return result;
}

function copySourceDirectory(name) {
  cpSync(join(SOURCE_DIR, name), join(PUBLIC_DIR, name), { recursive: true });
}

function build() {
  const buildId = sourceBuildId();
  rmSync(PUBLIC_DIR, { force: true, recursive: true });
  mkdirSync(join(PUBLIC_DIR, "pages"), { recursive: true });

  ["assets", "css", "js"].forEach(copySourceDirectory);

  filesIn(join(SOURCE_DIR, "static")).forEach((sourceFile) => {
    const destination = join(PUBLIC_DIR, relative(join(SOURCE_DIR, "static"), sourceFile));
    mkdirSync(dirname(destination), { recursive: true });
    const contents = extname(sourceFile) === ".svg"
      ? readFileSync(sourceFile)
      : replaceTokens(readFileSync(sourceFile, "utf8"), { BUILD_ID: buildId });
    writeFileSync(destination, contents);
  });

  filesIn(join(SOURCE_DIR, "pages")).forEach((sourceFile) => {
    const fileName = basename(sourceFile);
    const definition = pageDefinitions[fileName];
    if (!definition) throw new Error(`Página sem configuração de build: ${fileName}`);
    const destination = fileName === "index.html"
      ? join(PUBLIC_DIR, fileName)
      : join(PUBLIC_DIR, "pages", fileName);
    writeFileSync(destination, renderPage(sourceFile, definition, buildId));
  });

  console.log(`Frontend gerado em public/ (build ${buildId}).`);
}

build();
