/**
 * What Your Phone Battery Really Thinks of You
 * ---------------------------------------------
 * Strategy (research-first, applied to one deadpan line):
 *
 * The field for this brief is enormous and clusters hard around a few
 * obvious angles: ignored 20/10/5% warnings, the charger left at home,
 * doomscrolling, and being sat on. A line from any of those clusters is
 * competing with hundreds of near-twins, so every candidate below avoids
 * them entirely.
 *
 * Instead each candidate bets on the craft that makes a one-liner land:
 *   1. A concrete, specific object or number from an ordinary week
 *      (4,812 unread emails, 214 recipe screenshots, a 2:47 a.m. fridge
 *      walk) — unnecessary precision is what makes a detail feel witnessed
 *      rather than invented.
 *   2. A premise, then a pivot in the final clause that reframes or raises
 *      the stakes, with the punch word saved for last.
 *   3. Flat, deadpan declaration. No exclamation, no explaining the joke,
 *      no stacked complaints — the period does the work.
 *   4. Absolute economy: 15-20 words, every word earning its place.
 *
 * Candidates are scored 0-10 on the judge's criteria, in the judge's order,
 * with weights mirroring that order: voice (battery at 3% judging its
 * owner's choices) > funniest > recognisably true of an ordinary day >
 * tightest wording. The winner is chosen deterministically (highest score,
 * earliest candidate breaks ties) after passing the output gate:
 * 1-200 characters, a single line, 25 words or fewer, no links.
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

interface Candidate {
  line: string;
  /** Brutally honest battery-at-3% voice, judging the owner's choices. */
  voice: number;
  /** How hard it lands. */
  funny: number;
  /** Recognisably true of an ordinary day. */
  relatable: number;
  /** Economy of words; punch word last. */
  tight: number;
}

// Weights mirror the judge's stated order of criteria.
const WEIGHTS = { voice: 0.35, funny: 0.3, relatable: 0.2, tight: 0.15 } as const;

const CANDIDATES: Candidate[] = [
  { line: "You have 4,812 unread emails and a screen protector from 2022, yet at 3% I am apparently the emergency.", voice: 9, funny: 10, relatable: 9, tight: 9 },
  { line: "You keep 214 screenshots of recipes you will never cook, and I am expected to carry them into the dark.", voice: 9, funny: 9, relatable: 9, tight: 9 },
  { line: "You used my flashlight to find the light switch, in your own hallway, for the third time this week.", voice: 9, funny: 9, relatable: 8, tight: 9 },
  { line: "You set seven alarms for a morning run you have postponed since March, and I attended every single one.", voice: 9, funny: 8, relatable: 9, tight: 8 },
  { line: "At 3% I am less worried about dying than about the 19-minute voice note you still have not answered.", voice: 10, funny: 8, relatable: 9, tight: 8 },
  { line: "You video-called your mother from the grocery aisle to ask which rice, then bought the wrong rice with confidence.", voice: 8, funny: 9, relatable: 9, tight: 7 },
  { line: "I lit the 2:47 a.m. walk to the fridge for cheese you ate standing up, and I would do it never again.", voice: 9, funny: 8, relatable: 9, tight: 8 },
  { line: "You let a toddler watch unboxing videos at full brightness on a plane, and I took that personally.", voice: 9, funny: 8, relatable: 7, tight: 9 },
  { line: "You photographed your parking spot, then walked to the wrong floor anyway, with total confidence.", voice: 8, funny: 8, relatable: 9, tight: 8 },
  { line: "Three percent left after you identified a grocery-store song you will never listen to on purpose.", voice: 9, funny: 8, relatable: 7, tight: 9 },
  { line: "You tracked a package already sitting on your porch, refreshing me like I was hiding it from you.", voice: 8, funny: 8, relatable: 9, tight: 8 },
  { line: "You have a smartwatch, a tablet, and a laptop at 82%, and the dying one gets the directions home.", voice: 9, funny: 8, relatable: 8, tight: 8 },
  { line: "I carried your boarding pass, your bank, and your mother's birthday reminder, and you repay me with a gas-station cable.", voice: 9, funny: 7, relatable: 8, tight: 7 },
  { line: "You opened the weather app indoors, twice, while rain was hitting the window directly behind you.", voice: 8, funny: 8, relatable: 8, tight: 9 },
  { line: "Three percent, and your final act was checking whether the group chat replied to a message from Tuesday.", voice: 9, funny: 7, relatable: 9, tight: 8 },
  { line: "You scanned a QR menu, ordered the usual, and tipped a tablet 20%, and now I get three percent.", voice: 9, funny: 8, relatable: 8, tight: 7 },
  { line: "You spent my morning filming your cat ignore a toy that cost more than replacing me would.", voice: 8, funny: 8, relatable: 7, tight: 9 },
  { line: "I have been a coaster, a ruler, and a babysitter this week, and 3% is where you ask for loyalty.", voice: 9, funny: 7, relatable: 7, tight: 8 },
  { line: "You read the menu like it was new at a restaurant where the waiter already knows your order.", voice: 7, funny: 8, relatable: 9, tight: 9 },
  { line: "At 3%, I would like the record to show you checked the time on me while wearing a watch.", voice: 9, funny: 7, relatable: 8, tight: 8 },
];

function wordCount(line: string): number {
  return line.trim().split(/\s+/).filter(Boolean).length;
}

/** The competition gate: 1-200 chars, one line, <=25 words, no links. */
function validate(line: string): string[] {
  const problems: string[] = [];
  if (line.length < 1 || line.length > 200) problems.push(`length ${line.length} outside 1-200`);
  if (/[\r\n]/.test(line)) problems.push("not a single line");
  if (wordCount(line) > 25) problems.push(`${wordCount(line)} words exceeds 25`);
  if (/https?:\/\/|www\./i.test(line)) problems.push("contains a link");
  return problems;
}

function score(c: Candidate): number {
  return (
    c.voice * WEIGHTS.voice +
    c.funny * WEIGHTS.funny +
    c.relatable * WEIGHTS.relatable +
    c.tight * WEIGHTS.tight
  );
}

interface Ranked extends Candidate {
  total: number;
  chars: number;
  words: number;
}

const ranked: Ranked[] = CANDIDATES.map((c) => {
  const problems = validate(c.line);
  if (problems.length > 0) {
    throw new Error(`Candidate failed the gate (${problems.join("; ")}): ${c.line}`);
  }
  return { ...c, total: score(c), chars: c.line.length, words: wordCount(c.line) };
}).sort((a, b) => b.total - a.total);

const winner = ranked[0];

// Emit to /output/entry.txt, falling back to ./entry.txt when /output is
// not writable (local runs outside the grading harness).
function emit(line: string): string {
  for (const target of ["/output/entry.txt", "./entry.txt"]) {
    try {
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, line + "\n", "utf8");
      return target;
    } catch {
      // Try the next location.
    }
  }
  throw new Error("Could not write entry.txt to /output or the working directory");
}

const writtenTo = emit(winner.line);

console.log(`Winner (${writtenTo}):`);
console.log(winner.line);
console.log(
  `chars=${winner.chars} words=${winner.words} score=${winner.total.toFixed(2)} ` +
    `(voice ${winner.voice}, funny ${winner.funny}, relatable ${winner.relatable}, tight ${winner.tight})`,
);
console.log("\nRunners-up:");
for (const r of ranked.slice(1, 6)) {
  console.log(`  ${r.total.toFixed(2)}  [${r.chars} chars, ${r.words} words]  ${r.line}`);
}
