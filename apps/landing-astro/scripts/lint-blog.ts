/**
 * Lints blog posts against the post voice model (docs/features/blog.md).
 *
 * A post mixes two kinds of text: blocks the author wrote, marked with
 * `<div data-voice="human" data-source="<section>">`, and everything else,
 * drafted with an AI and reviewed. This script checks both sides:
 *
 * - voice: every human block matches its section in the post's `human.md`
 *   (spelling and grammar fixes allowed, rewrites not), and the post opens
 *   with one;
 * - content: no TODO or `[COMPLETAR` placeholder ships;
 * - style: the AI-drafted text avoids the tells readers spot on sight.
 *
 *   bun run lint-blog                       # every post
 *   bun run lint-blog 2026-08-mediabunny-electron
 *
 * Exits non-zero when any error is found; warnings never fail the run.
 */
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const BLOG = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "content", "blog");

// A human block may differ from its source by spelling and grammar fixes.
// Measured as word-level similarity; below this, the text was rewritten.
const MIN_SIMILARITY = 0.85;
// At most one em dash per this many words of AI-drafted prose.
const WORDS_PER_EM_DASH = 200;
// More bold spans than this in one section reads as shouting.
const MAX_BOLD_PER_SECTION = 1;

const BANNED_PHRASES = [
  "honesty section",
  "the post i wish i'd found",
  "the post i wish i had found",
  "let's dive in",
  "delve",
  "game-changer",
  "game changer",
  "it's worth noting",
  "it is worth noting",
  "without further ado",
  "buckle up",
  "here's the thing",
  "in today's fast-paced",
  "at the end of the day",
];

// "X isn't A. It's B." — the contrast reveal, the single most recognisable tell.
const CONTRAST_REVEAL =
  /\b(?:is not|isn't|was not|wasn't|are not|aren't|not)\b[^.!?\n]{0,120}[.!?]\s+(?:It's|It is|That's|That is|This is|They're|It was)\b/g;

const HUMAN_BLOCK = /<div data-voice="human" data-source="([a-z0-9-]+)">([\s\S]*?)<\/div>/g;
const PLACEHOLDER = /\bTODO\b|\[COMPLETAR|\bTBD\b/;

type Level = "error" | "warn";
interface Finding {
  level: Level;
  rule: string;
  message: string;
}

const stripFrontmatter = (text: string) => text.replace(/^---\n[\s\S]*?\n---\n/, "");
const stripCode = (text: string) => text.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");
const stripComments = (text: string) => text.replace(/<!--[\s\S]*?-->/g, "");
const words = (text: string) =>
  text
    .toLowerCase()
    .replace(/[*_`>#[\]()]/g, " ")
    .replace(/[^\p{L}\p{N}'\s-]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);

/** Dice coefficient over the longest common word subsequence. */
function similarity(a: string[], b: string[]): number {
  if (a.length === 0 && b.length === 0) return 1;
  const prev = new Array<number>(b.length + 1).fill(0);
  for (const wordA of a) {
    let diagonal = 0;
    for (let j = 1; j <= b.length; j++) {
      const above = prev[j];
      prev[j] = wordA === b[j - 1] ? diagonal + 1 : Math.max(prev[j], prev[j - 1]);
      diagonal = above;
    }
  }
  return (2 * prev[b.length]) / (a.length + b.length);
}

/** `## section` → body, with guidance comments removed. */
function parseHumanFile(text: string): Map<string, string> {
  const sections = new Map<string, string>();
  const parts = stripComments(text).split(/^## +([a-z0-9-]+)\s*$/m);
  for (let i = 1; i < parts.length; i += 2) sections.set(parts[i], parts[i + 1].trim());
  return sections;
}

async function lintPost(folder: string): Promise<Finding[]> {
  const findings: Finding[] = [];
  const add = (level: Level, rule: string, message: string) =>
    findings.push({ level, rule, message });

  const source = await readFile(join(BLOG, folder, "index.md"), "utf8");
  const body = stripFrontmatter(source);

  // ── voice ────────────────────────────────────────────────────────────
  const blocks = [...body.matchAll(HUMAN_BLOCK)];
  if (blocks.length === 0) {
    add("error", "voice/missing", "no human block; the hook must be written by the author");
  } else {
    const firstHeading = body.search(/^## /m);
    if (firstHeading !== -1 && (blocks[0].index ?? 0) > firstHeading) {
      add(
        "error",
        "voice/hook-first",
        "the first human block must come before the first `##` heading",
      );
    }

    const humanPath = join(BLOG, folder, "human.md");
    if (!existsSync(humanPath)) {
      add("error", "voice/source", "human blocks exist but human.md is missing");
    } else {
      const sections = parseHumanFile(await readFile(humanPath, "utf8"));
      for (const [, name, inner] of blocks) {
        const original = sections.get(name);
        if (original === undefined) {
          add("error", "voice/source", `block "${name}" has no "## ${name}" section in human.md`);
          continue;
        }
        if (original === "" || PLACEHOLDER.test(original)) {
          add("error", "voice/unwritten", `human.md section "${name}" is still empty`);
          continue;
        }
        const score = similarity(words(original), words(stripComments(inner)));
        if (score < MIN_SIMILARITY) {
          add(
            "error",
            "voice/rewritten",
            `block "${name}" is ${Math.round(score * 100)}% similar to human.md (min ${MIN_SIMILARITY * 100}%); fix spelling and grammar only`,
          );
        }
      }
    }
  }

  // ── content ──────────────────────────────────────────────────────────
  // Walk the whole file so the reported line numbers match the editor's.
  let inFence = false;
  const bodyStart = source.length - body.length;
  let lineStart = 0;
  source.split("\n").forEach((line, i) => {
    const offset = lineStart;
    lineStart += line.length + 1;
    if (offset < bodyStart) return;
    if (line.trimStart().startsWith("```")) inFence = !inFence;
    if (inFence) return;
    const prose = line.replace(/`[^`\n]*`/g, "");
    if (PLACEHOLDER.test(prose))
      add("error", "content/placeholder", `line ${i + 1}: ${line.trim().slice(0, 80)}`);
  });

  // ── style (AI-drafted text only) ─────────────────────────────────────
  const drafted = stripComments(stripCode(body.replace(HUMAN_BLOCK, "")));
  const draftedWords = words(drafted).length;

  const emDashes = (drafted.match(/—/g) ?? []).length;
  const allowed = Math.max(1, Math.ceil(draftedWords / WORDS_PER_EM_DASH));
  if (emDashes > allowed) {
    add(
      "error",
      "style/em-dash",
      `${emDashes} em dashes in ${draftedWords} words (max ${allowed})`,
    );
  }

  for (const match of drafted.matchAll(CONTRAST_REVEAL)) {
    add("error", "style/contrast-reveal", `"${match[0].replace(/\s+/g, " ").slice(0, 100)}"`);
  }

  const lower = drafted.toLowerCase();
  for (const phrase of BANNED_PHRASES) {
    if (lower.includes(phrase)) add("error", "style/banned-phrase", `"${phrase}"`);
  }

  for (const section of drafted.split(/^## /m)) {
    const bold = (section.match(/\*\*[^*\n]+\*\*/g) ?? []).length;
    if (bold > MAX_BOLD_PER_SECTION) {
      const heading = section.split("\n")[0].trim() || "(intro)";
      add(
        "warn",
        "style/bold",
        `${bold} bold spans in "${heading.slice(0, 50)}" (max ${MAX_BOLD_PER_SECTION})`,
      );
    }
  }

  return findings;
}

const requested = process.argv.slice(2);
const folders = requested.length
  ? requested
  : (await readdir(BLOG, { withFileTypes: true }))
      .filter((e) => e.isDirectory())
      .map((e) => e.name);

let errors = 0;
for (const folder of folders) {
  if (!existsSync(join(BLOG, folder, "index.md"))) {
    console.log(`✗ ${folder}: no index.md`);
    errors++;
    continue;
  }
  const findings = await lintPost(folder);
  const postErrors = findings.filter((f) => f.level === "error").length;
  errors += postErrors;
  console.log(`${postErrors ? "✗" : "✓"} ${folder}`);
  for (const f of findings)
    console.log(`  ${f.level === "error" ? "error" : "warn "} ${f.rule}: ${f.message}`);
}

console.log(errors ? `\n${errors} error(s)` : "\n✓ all posts pass");
process.exit(errors ? 1 : 0);
