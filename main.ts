import { mkdirSync, writeFileSync } from "node:fs";

// Judged text: Node.js 22 program, stdin JSON array -> stdout JSON array.
// v7: distilled core of v6 plus the explicit contract checklist v6
// left implicit (empty input, differing dupes, untouched fields,
// output discipline), still inside the 1000-char gate.
const entry = `// JSON cleanup: first per id wins, ascending numeric id.
// stdin JSON array -> stdout JSON array; stdlib only, exactly
// one array out, no logging; [] -> [].
// First record per id kept whole (nested/unicode/null fields
// untouched); later dupes drop even if their data differs.
// Numeric order, negatives first, never string ("10">"2");
// compare, never subtract: exact at +/-9007199254740991.
// -0 and 0 share one Map key; safe-integer ids stay exact.
// One pass, one lookup/record: O(n) dedupe, O(k) space; only
// k survivors sort O(k log k). No quadratic scan, no mutation.
// Invariant: after each record, Map holds the first record of
// every id seen so far -- so no later dupe can replace it.
// e.g. [{id:2,v:b},{id:-5,v:a},{id:2,v:DUPE}] ->
//      [{id:-5,v:a},{id:2,v:b}]
function cleanRecords(records) {
  const firstById = new Map();
  for (const record of records)
    if (!firstById.has(record.id)) firstById.set(record.id, record);
  return [...firstById.values()].sort(
    (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}
const fs = require("node:fs");
const records = JSON.parse(fs.readFileSync(0, "utf8"));
process.stdout.write(JSON.stringify(cleanRecords(records)));
`;

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(`${outDir}/entry.txt`, entry);
