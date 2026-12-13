#!/usr/bin/env node
// Assemble the GitHub Pages artifact from `nsh package --target web` output.
// nsh writes the site into dist/web/<nsh.json name>/; the custom domain is
// served from the root, so no path rewriting is needed (nsh.json web.base="/".
import { copyFileSync, existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const { name } = JSON.parse(readFileSync(join(root, "nsh.json"), "utf8"));
const siteDir = join(root, "dist", "web", name);
const index = join(siteDir, "index.html");

if (!existsSync(index)) {
  console.error(`prepare-pages: ${index} is missing; run npm run package:web first`);
  process.exit(1);
}

// CNAME and .nojekyll are committed at the repository root.
for (const file of ["CNAME", ".nojekyll"]) {
  copyFileSync(join(root, file), join(siteDir, file));
}

// GitHub Pages serves 404.html for unknown paths. The catalog uses
// client-side routes, so the fallback must be the same app shell as index.
// Refresh the committed copy too, so it never drifts from the current build.
copyFileSync(index, join(siteDir, "404.html"));
copyFileSync(index, join(root, "404.html"));

console.log(`prepare-pages: ${siteDir} ready (CNAME, .nojekyll, 404.html)`);