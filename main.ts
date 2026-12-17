import { mkdirSync, writeFileSync } from "node:fs";

// Judged text: Node.js 22 program, stdin JSON array -> stdout JSON array.
// v5: full contract -- duplicates, -0, nested fields, empty, exact order.
const entry = `// JSON cleanup: first per id wins, numeric order.
// Pure core, no IO/mutation: one pass, one Map lookup per record,
// O(n) dedupe, O(k) space; only k survivors sort, O(k log k).
function cleanRecords(records) {
  const firstById = new Map();
  for (const record of records) {
    // First wins: duplicates drop; survivor stored untouched, so
    // nested/unicode fields survive. SameValueZero: -0 is 0's id.
    if (!firstById.has(record.id)) firstById.set(record.id, record);
  }
  // Compare, never subtract: exact at +/-9007199254740991 and
  // for negatives, never string order ("10" before "2").
  const byId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  return [...firstById.values()].sort(byId);
}
// Stdlib only: stdin in, one array out ("[]" if empty).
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
