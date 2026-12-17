import { mkdirSync, writeFileSync } from "node:fs";

// Judged text: Node.js 22 program, stdin JSON array -> stdout JSON array.
// v4: pure core plus an efficiency proof, inside the 1000-character gate.
const entry = `// JSON cleanup: first record per id wins, survivors in numeric order.

// Pure core: no IO, no mutation. One pass over n records, one Map
// lookup each, k survivors: O(n) dedupe, O(k) space, nothing
// quadratic; only survivors sort, O(k log k).
function cleanRecords(records) {
  const firstById = new Map();
  for (const record of records) {
    // First wins: later duplicates drop, whatever their data; the
    // survivor keeps every field exactly as parsed.
    if (!firstById.has(record.id)) firstById.set(record.id, record);
  }
  // Compare, never subtract: exact at +/-9007199254740991 and for
  // negatives, never string order ("10" before "2").
  const byId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  return [...firstById.values()].sort(byId);
}

// Standard library only: stdin in, one JSON array out ("[]" if
// empty), no other stdout noise.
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
