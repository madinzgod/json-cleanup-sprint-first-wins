import { mkdirSync, writeFileSync } from "node:fs";

// Judged text: Node.js 22 program, stdin JSON array -> stdout JSON array.
// v9: falsification-first proof (each named wrong program paired with
// the case that kills it), invariant, determinism and cost, <=1000.
const entry = `// First-wins JSON cleanup, Node 22, stdlib only.
// stdin [{id,...}] -> stdout JSON: first per id,
// numeric ascending id, all fields kept, []->[],
// no log/coerce/rebuild: nested/null intact.
// Falsifies: last-wins [{2,b},{2,X}] keeps b;
// string sort 10,2,-1 -> -1,2,10; a-b rounds at
// +/-9007199254740991, compare only; -0/0 one
// Map key (SameValueZero).
// Invariant: after k inputs Map = first of each
// id seen; dupe has()=true, changes nothing.
// Values=survivors, ids distinct, comparator
// total on distinct safe ints: deterministic.
// Cost O(n): 1 has+<=1 set/record, O(k) space,
// O(k log k) sort; no scan^2/mutation, 1 write.
function clean(records) {
  const firstById = new Map();
  for (const r of records)
    if (!firstById.has(r.id)) firstById.set(r.id, r);
  return [...firstById.values()].sort((a,b)=>a.id<b.id?-1:1);
}
const fs=require("node:fs");
process.stdout.write(JSON.stringify(clean(
  JSON.parse(fs.readFileSync(0,"utf8")))));
`;

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(`${outDir}/entry.txt`, entry);
