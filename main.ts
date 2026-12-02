// The Houseplant's Complaint, One Line — make.fun bounty entry.
//
// A tiny program: it writes the single text message a thirsty
// houseplant sends its owner after a week without water to entry.txt
// and verifies the file byte-for-byte before exiting, so the sealed
// gate only ever sees a valid 1–140 character, at most 20-word line.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The line, as it appears on the owner's phone. Fern names herself,
// counts the dry days and the fallen leaves, and ends on the twist:
// the watering can — the one tool that could save her — has filed
// for divorce.
const LINE =
  "7:04 PM. I'm Fern, seven days, no water. " +
  "Three leaves down, soil cracked, " +
  "and your watering can filed for divorce.";

// The sealed gate: entry.txt must be 1 to 140 characters of UTF-8
// text, at most 20 words, not only white space, on a single line.
const MAX_CHARS = 140;
const MAX_WORDS = 20;

function checkLine(text: string): { words: number; bytes: number } {
  const words = text.split(/\s+/).filter(Boolean);
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("line must be a single line with no line breaks");
  }
  if (text.length < 1 || text.length > MAX_CHARS) {
    throw new Error(`line is ${text.length} characters, outside the 1-${MAX_CHARS} gate`);
  }
  if (words.length > MAX_WORDS) {
    throw new Error(`line is ${words.length} words, over the ${MAX_WORDS}-word cap`);
  }
  if (!text.trim()) {
    throw new Error("line is blank");
  }
  return { words: words.length, bytes: Buffer.byteLength(text, "utf8") };
}

const checked = checkLine(LINE);

const outDir = process.env.MAKEFUN_OUTPUT_DIR?.trim() || "/output";
mkdirSync(outDir, { recursive: true });

const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, LINE, "utf8");

// Read it back and self-check before exiting successfully.
const back = readFileSync(outPath, "utf8");
if (back !== LINE) {
  throw new Error("entry.txt does not match the line exactly");
}
const rechecked = checkLine(back);
if (rechecked.words !== checked.words || rechecked.bytes !== checked.bytes) {
  throw new Error("entry.txt changed between write and read-back");
}

console.log(
  `Wrote ${LINE.length} characters (${checked.bytes} bytes), ${checked.words} words to ${outPath}`,
);
