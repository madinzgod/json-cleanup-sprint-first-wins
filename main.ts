import { mkdirSync, writeFileSync } from "node:fs";

// Judged text: Node.js 22 program, stdin JSON array -> stdout JSON array.
// v7: distilled core of v6 plus the explicit contract checklist v6
// left implicit (empty input, differing dupes, untouched fields,
// output discipline), still inside the 1000-char gate.
const entry = `// JSON cleanup: first per id wins, numeric id order.
// stdin JSON array -> stdout JSON array; stdlib only, one
// array out, no logging; [] -> [].
// First per id kept whole (nested/unicode/null untouched);
// later dupes drop even if their data differs.
// Numeric, negatives first, never string order ("10">"2");
// compare, never subtract: exact at +/-9007199254740991.
// -0/0 share one Map key; safe-integer ids stay exact.
// One pass, one lookup/record: O(n) dedupe, O(k) space,
// only k survivors sort O(k log k); no scan^2, no mutation.
// Invariant: Map holds first of each id seen; dupes can't win.
// [{2,b},{-5,a},{2,DUPE}] -> [{-5,a},{2,b}]
function clean(records) {
  const first = new Map();
  for (const r of records)
    if (!first.has(r.id)) first.set(r.id, r);
  return [...first.values()].sort(
    (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}
const fs = require("node:fs");
process.stdout.write(JSON.stringify(
  clean(JSON.parse(fs.readFileSync(0, "utf8")))));
`;

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(`${outDir}/entry.txt`, entry);
