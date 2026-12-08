// Late Again: The One-Line Excuse-Off — a one-line excuse for being late.
//
// The entry is a single line: an excuse that escalates. First beat: a taxi
// takes a wrong turn into a wedding. Second beat: the bride's mother
// redefines the latecomer as the best man. Closing twist: he had to stay
// for the speeches, so the excuse itself made him even later. The line is
// a literal in this file: the program is deterministic, uses no network,
// no randomness, no clock and reads nothing outside the repository. It
// writes the line to $MAKEFUN_OUTPUT_DIR/entry.txt (or /output/entry.txt
// by default, ./output/entry.txt when /output is not writable) and leaves
// the file world-readable (0644) so the grader can read it as another user.

import { chmodSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE: string =
  "Sorry I'm late — the taxi took a wrong turn and dropped me at a wedding, and the bride's mother has listed me as best man, so I had to stay for the speeches.";

function pickOutputDir(): string {
  const fromEnv: string | undefined = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv) {
    return fromEnv;
  }
  for (const candidate of ["/output", "./output"]) {
    try {
      mkdirSync(candidate, { recursive: true });
      // Probe that the directory is actually writable before committing
      // to it: a directory that exists but rejects writes must fall
      // through to the next candidate instead of failing the run.
      const probe: string = join(candidate, ".write-test");
      writeFileSync(probe, "", "utf-8");
      unlinkSync(probe);
      return candidate;
    } catch {
      continue;
    }
  }
  return "./output";
}

function main(): void {
  const text: string = LINE;
  if (text.length < 1 || text.length > 200) {
    throw new Error(`entry is ${text.length} chars, must be 1-200`);
  }
  if (!text.trim()) {
    throw new Error("entry must not be only whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  Buffer.from(text, "utf-8");

  const outDir: string = pickOutputDir();
  mkdirSync(outDir, { recursive: true });
  const path: string = join(outDir, "entry.txt");
  writeFileSync(path, text, "utf-8");
  chmodSync(path, 0o644);
  // Read it back and verify byte-for-byte what was written, so a
  // silent write failure can never pass as a successful run.
  const back: string = readFileSync(path, "utf-8");
  if (back !== text) {
    throw new Error("read-back mismatch");
  }
}

main();
