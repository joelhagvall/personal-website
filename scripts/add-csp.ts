// Writes the per-page CSP meta tag into every built HTML file. See scripts/csp.ts.
// addCspMeta skips files that already have the tag in <head> and throws on missing <head>.
import fs from "fs";
import path from "path";

import { addCspMeta, hasHeadCspMeta } from "./csp";

const OUTPUT_DIRS = ["out"];

function htmlFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(full);
    return entry.isFile() && entry.name.endsWith(".html") ? [full] : [];
  });
}

for (const dir of OUTPUT_DIRS.map((d) => path.resolve(process.cwd(), d))) {
  if (!fs.existsSync(dir)) continue;
  const files = htmlFiles(dir);
  for (const file of files) {
    const updated = addCspMeta(fs.readFileSync(file, "utf-8"));
    if (!hasHeadCspMeta(updated)) {
      throw new Error(`CSP meta injection failed for ${file}`);
    }
    fs.writeFileSync(file, updated);
  }
  console.log(`CSP hashes added to ${files.length} HTML files in ${dir}`);
}
