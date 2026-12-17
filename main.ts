// JSON Cleanup Sprint entry builder.
//
// The judged artifact is a short standalone program, so this file
// assembles that program line by line and stores the finished text
// as entry.txt in the output directory (MAKEFUN_OUTPUT_DIR, or
// /output when the variable is unset). Building from an explicit
// list of lines keeps the emitted text obvious and byte-stable:
// nothing here depends on time, randomness, or the environment
// beyond the destination folder.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const lines = [
  "// JSON cleanup: keep the first record for each id, then order by id.",
  "",
  'import { readFileSync } from "node:fs";',
  "",
  "// stdin is one valid JSON array of records; parse it at once.",
  'const rows = JSON.parse(readFileSync(0, "utf8"));',
  "",
  "// One scan deduplicates: seenIds remembers ids already kept,",
  "// so the earliest record per id survives and later copies are",
  "// skipped. Records stay whole, preserving nested values and",
  "// each object's original field order.",
  "const seenIds = new Set();",
  "const kept = [];",
  "for (const row of rows) {",
  "  if (seenIds.has(row.id)) continue;",
  "  seenIds.add(row.id);",
  "  kept.push(row);",
  "}",
  "",
  "// Sort by numeric id ascending; comparing instead of",
  "// subtracting keeps safe-integer extremes exactly ordered.",
  "kept.sort((left, right) =>",
  "  left.id < right.id ? -1 : left.id > right.id ? 1 : 0,",
  ");",
  "",
  'process.stdout.write(JSON.stringify(kept) + "\\n");',
];

const programText = lines.join("\n") + "\n";

const destination = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(destination, { recursive: true });
writeFileSync(join(destination, "entry.txt"), programText, "utf8");
