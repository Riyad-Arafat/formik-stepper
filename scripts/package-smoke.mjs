import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const projectRoot = resolve(import.meta.dirname, "..");
const packageJson = JSON.parse(
  readFileSync(resolve(projectRoot, "package.json"), "utf8"),
);

const expectedExports = [
  ".",
  "./core",
  "./default",
  "./persistence",
  "./fields/checkbox",
  "./fields/input",
  "./fields/number",
  "./fields/radio",
  "./fields/select",
  "./fields/switch",
  "./fields/textarea",
  "./styles.css",
];

for (const exportName of expectedExports) {
  assert.ok(
    packageJson.exports[exportName],
    `Missing package export: ${exportName}`,
  );
}

const exportTargets = Object.values(packageJson.exports).flatMap((entry) =>
  typeof entry === "string" ? [entry] : Object.values(entry),
);

for (const target of new Set(exportTargets)) {
  assert.ok(
    existsSync(resolve(projectRoot, target)),
    `Package export target does not exist: ${target}`,
  );
}

const fieldEntries = [
  "fields/checkbox.js",
  "fields/input.js",
  "fields/number.js",
  "fields/radio.js",
  "fields/select.js",
  "fields/switch.js",
  "fields/textarea.js",
];
const runtimeEntries = [
  "index.js",
  "core.js",
  "default.js",
  "persistence.js",
  ...fieldEntries,
];

const collectFiles = (directory) =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(directory, entry.name);
    return entry.isDirectory() ? collectFiles(path) : [path];
  });

for (const declaration of collectFiles(resolve(projectRoot, "dist")).filter(
  (file) => file.endsWith(".d.ts"),
)) {
  const source = readFileSync(declaration, "utf8");
  assert.doesNotMatch(
    source,
    /(?<!React\.)\bJSX\./,
    `${declaration} uses the React 19-incompatible global JSX namespace`,
  );
  assert.doesNotMatch(
    source,
    /(?:from|import) ["']\.\.?\/(?![^"']+\.js["'])/,
    `${declaration} contains an extensionless ESM import`,
  );
}

await Promise.all(
  runtimeEntries.map((entry) =>
    import(pathToFileURL(resolve(projectRoot, "dist", entry)).href),
  ),
);

for (const entry of runtimeEntries) {
  const source = readFileSync(resolve(projectRoot, "dist", entry), "utf8");
  assert.doesNotMatch(
    source,
    /\.css(?:["'])/,
    `${entry} must not import CSS implicitly`,
  );
}

const aggregateStyles = readFileSync(
  resolve(projectRoot, "dist/styles.css"),
  "utf8",
);
assert.match(aggregateStyles, /\.\/stepper\/styles\.css/);
assert.match(aggregateStyles, /\.\/style\.css/);

const javascriptFiles = collectFiles(resolve(projectRoot, "dist")).filter(
  (file) => file.endsWith(".js"),
);
const runtimeBytes = javascriptFiles.reduce(
  (total, file) => total + statSync(file).size,
  0,
);
const importPattern = /(?:from\s*|import\s*)["'](\.[^"']+)["']/g;
const entryClosure = (entry) => {
  const visited = new Set();
  const visit = (file) => {
    if (visited.has(file)) return;
    visited.add(file);
    const source = readFileSync(file, "utf8");
    for (const match of source.matchAll(importPattern)) {
      visit(resolve(dirname(file), match[1]));
    }
  };
  visit(resolve(projectRoot, "dist", entry));
  return [...visited].reduce((total, file) => total + statSync(file).size, 0);
};
const defaultBytes = entryClosure("default.js");
const fieldEntryBytes = fieldEntries.map((entry) => [entry, entryClosure(entry)]);
const largestField = fieldEntryBytes.reduce((largest, current) =>
  current[1] > largest[1] ? current : largest,
);
const coreBytes = statSync(resolve(projectRoot, "dist/core.js")).size;

assert.ok(
  defaultBytes <= 34_000,
  `Default entry footprint ${defaultBytes} B exceeds the 34,000 B budget`,
);
assert.ok(
  coreBytes <= 512,
  `Core entry size ${coreBytes} B exceeds the 512 B budget`,
);
assert.ok(
  largestField[1] <= 7_000,
  `${largestField[0]} footprint ${largestField[1]} B exceeds the 7,000 B field budget`,
);

console.log(
  `Package smoke passed (${defaultBytes} B default footprint, ${largestField[1]} B largest field, ${runtimeBytes} B shipped JavaScript).`,
);
