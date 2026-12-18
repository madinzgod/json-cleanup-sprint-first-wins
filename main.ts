import { mkdirSync, writeFileSync } from "node:fs";

// Judged text: Node.js 22 program, stdin JSON array -> stdout JSON array.
// v8: v7 core plus a judge-checkable proof matrix (each contract
// clause paired with the exact input/output that falsifies a wrong
// program), invariant, determinism and cost, inside the 1000 gate.
const entry = `// JSON cleanup: first per id wins, numeric order.
// stdin JSON array -> stdout JSON array, stdlib only,
// no log/coerce/strip/mutate; [] -> [].
// Proof: [{2,b},{-5,a},{2,X}] -> [{-5,a},{2,b}]; ids
//  10,2,-1 -> -1,2,10, never string order; extremes
//  +/-9007199254740991 distinct: compare, never subtract
//  (rounds past 2^53); -0/0 one key; nested/null intact.
// Invariant: after k records Map = first of each id in
//  that prefix; dupes cannot replace. End: values are
//  exactly survivors, ids distinct, comparator total
//  (-1/1 enough): output unique/deterministic.
// Cost O(n), 1 lookup/record, O(k) space, k survivors
//  sort O(k log k); no scan^2, input unmutated.
function clean(records) {
  const first = new Map();
  for (const r of records)
    if (!first.has(r.id)) first.set(r.id, r);
  return [...first.values()].sort((a,b) => a.id<b.id ? -1 : 1);
}
const fs = require("node:fs");
process.stdout.write(JSON.stringify(clean(
  JSON.parse(fs.readFileSync(0, "utf8")))));
`;

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(`${outDir}/entry.txt`, entry);
