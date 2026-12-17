// JSON Cleanup Sprint: writes the entry program (the text the judge
// reads) to /output/entry.txt. The program itself is below, verbatim.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const program = `// JSON cleanup: first record per id wins, survivors sorted by numeric id.
import { readFileSync } from "node:fs";

// Input is always a valid JSON array of objects; read stdin in one go.
const records = JSON.parse(readFileSync(0, "utf8"));

// One pass indexes the first record for each id; later duplicates, even
// with different data, are dropped. Records are stored whole, so every
// field and its original order are preserved exactly.
const firstById = new Map();
for (const record of records) {
  if (!firstById.has(record.id)) firstById.set(record.id, record);
}

// Sort ids as numbers (negatives and large safe integers included), not
// as strings. Comparing with < and > instead of subtracting keeps the
// order exact even for ids near opposite safe-integer extremes.
const survivors = [...firstById.entries()]
  .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
  .map(([, record]) => record);

process.stdout.write(JSON.stringify(survivors) + "\\n");
`;

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), program, "utf8");
