import { mkdirSync, writeFileSync } from "node:fs";

// Judged text: Node.js 22 program, stdin JSON array -> stdout JSON array.
// v6: distilled reference -- same proof as v5, shorter and clearer.
const entry = `// JSON cleanup: first record per id wins, numeric id order.

// Pure core (no IO, no mutation): one pass, one Map lookup per
// record -- O(n) dedupe, O(k) space for k survivors, no quadratic
// rescans; only survivors sort, O(k log k).
function cleanRecords(records) {
  const firstById = new Map();
  for (const record of records) {
    // First wins: duplicates drop; the survivor is stored untouched,
    // so nested/unicode fields survive. -0 and 0 share one Map key.
    if (!firstById.has(record.id)) firstById.set(record.id, record);
  }
  // Compare, never subtract: exact for negatives and safe integers
  // at +/-9007199254740991, never string order ("10" before "2").
  const byId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  return [...firstById.values()].sort(byId);
}

// Stdlib only: stdin in, exactly one JSON array out, "[]" if empty.
if (require.main === module) {
  const fs = require("node:fs");
  const records = JSON.parse(fs.readFileSync(0, "utf8"));
  process.stdout.write(JSON.stringify(cleanRecords(records)));
}
module.exports = { cleanRecords };
`;

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(`${outDir}/entry.txt`, entry);
