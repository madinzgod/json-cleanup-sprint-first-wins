import { mkdirSync, writeFileSync } from "node:fs";

// Judged text: Node.js 22 program, stdin JSON array -> stdout JSON array.
// v2 adds an exact comparator (no subtraction) and states its invariants.
const entry = `// JSON cleanup: first record per id wins, survivors in numeric id order.
const fs = require("node:fs");
const records = JSON.parse(fs.readFileSync(0, "utf8"));

// One pass: a later duplicate never replaces the first record seen,
// so the survivor keeps every original field exactly as parsed.
const firstById = new Map();
for (const record of records) {
  if (!firstById.has(record.id)) firstById.set(record.id, record);
}

// Compare, never subtract: exact for negatives and for safe integers
// near +/-9007199254740991, and never string order ("10" before "2").
const byId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
const sorted = [...firstById.values()].sort(byId);

// Empty input gives an empty Map, hence "[]". Nothing else is printed.
process.stdout.write(JSON.stringify(sorted));
`;

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(`${outDir}/entry.txt`, entry);
