import { mkdirSync, writeFileSync } from "node:fs";

// The judged text is the Node.js 22 program below: first record per id
// wins, survivors sort by ascending numeric id, every field preserved.
const entry = `const fs = require("node:fs");
const records = JSON.parse(fs.readFileSync(0, "utf8"));
const firstById = new Map();
for (const record of records) {
  if (!firstById.has(record.id)) firstById.set(record.id, record);
}
const sorted = [...firstById.values()].sort((a, b) => a.id - b.id);
process.stdout.write(JSON.stringify(sorted));
`;

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(`${outDir}/entry.txt`, entry);
