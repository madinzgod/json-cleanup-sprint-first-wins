import { mkdirSync, writeFileSync } from "node:fs";

// Judged text: Node.js 22 program, stdin JSON array -> stdout JSON array.
// v3 separates the pure cleanup from IO, so the logic is testable alone.
const entry = `// JSON cleanup: first record per id wins, survivors in numeric id order.
"use strict";

// Pure core: no IO, no mutation of the input records. A later duplicate
// never replaces the first record, so every original field survives.
function cleanRecords(records) {
  const firstById = new Map();
  for (const record of records) {
    if (!firstById.has(record.id)) firstById.set(record.id, record);
  }
  // Compare, never subtract: exact for negatives and safe integers near
  // +/-9007199254740991, and never string order ("10" before "2").
  const byId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  return [...firstById.values()].sort(byId);
}

// Thin IO shell (standard library only): read stdin, write one array.
// Empty input cleans to [], so stdout is "[]" and nothing else.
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
