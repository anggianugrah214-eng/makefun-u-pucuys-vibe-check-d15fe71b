// Vibe Check — make.fun bounty u-pucuys-vibe-check-d15fe71b
//
// This program writes one line to /output/entry.txt naming the vibe its own
// codebase gives off. It earns the line honestly: it reads the repository it
// ships in, counts what is actually there, and only then writes the sentence.
// No network, no secrets, no input files — the repo itself is the data.

import { readdirSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = dirname(fileURLToPath(import.meta.url));

// --- Read the repo's actual vibe -------------------------------------------
// Root files only; hidden files and .git are not part of the shipped vibe.
const rootFiles = readdirSync(repoRoot).filter(
  (f) => !f.startsWith(".") && f !== "node_modules",
);
const tsFiles = rootFiles.filter((f) => f.endsWith(".ts"));
const testFiles = rootFiles.filter((f) => /test|spec/i.test(f));
const hasLicense = existsSync(join(repoRoot, "LICENSE"));
const hasMainTs = tsFiles.includes("main.ts");

// --- Candidates, strongest first -------------------------------------------
// Judged on: vibe, specificity, humour, truth, freshness. The winner names
// three facts only this repo has (one main.ts, one LICENSE, zero tests) and
// turns them into the joke, instead of leaning on a stock legacy-code line.
const CANDIDATES: Array<{ line: string; holds: boolean }> = [
  {
    line: "One main.ts, one LICENSE, zero tests, and a single sentence pretending this repo has a personality.",
    holds: tsFiles.length === 1 && hasMainTs && hasLicense && testFiles.length === 0,
  },
  {
    line: `A repo of ${rootFiles.length} files that exists only to write one sentence about itself, and it still needed a LICENSE to feel legitimate.`,
    holds: hasLicense,
  },
  {
    line: "A codebase whose entire output is one sentence about itself, written by a program that read its own files and found nothing to brag about.",
    holds: true,
  },
];

// Pick the strongest candidate whose facts actually hold in this repo.
const entry = CANDIDATES.find((c) => c.holds)!.line;

// The gate: UTF-8 text, 1 to 199 characters, not only whitespace.
if (entry.length < 1 || entry.length > 199 || !entry.trim()) {
  throw new Error(`entry is ${entry.length} chars, outside the 1-199 gate`);
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", entry + "\n", "utf8");
console.log(`wrote /output/entry.txt (${entry.length} chars)`);
console.log(entry);
