/**
 * Reports every unfilled author placeholder, and which projects are being
 * withheld from the site because of one.
 *
 * The site degrades quietly around placeholders — optional fields are dropped
 * and a project with an unfilled tagline never renders — which is right for a
 * visitor and wrong for the author. This is the counterweight: run it before
 * a deploy to see what the site is hiding.
 *
 *   bun run check-content
 *
 * Exits non-zero when anything is outstanding, so CI can gate on it.
 */
import { readdir, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "src");
// Only content and data can carry a real placeholder. Scanning source too
// would just match the marker constant and the comment that documents it.
const SCANNED = [join(ROOT, "content"), join(ROOT, "data")];
const MARKER = "[COMPLETAR";

interface Hit {
  file: string;
  line: number;
  text: string;
}

async function walk(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((entry) => {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) return walk(path);
      return /\.(md|json)$/.test(entry.name) ? [path] : [];
    }),
  );
  return files.flat();
}

const hits: Hit[] = [];
const withheld: string[] = [];
const withheldJobs: string[] = [];

for (const file of (await Promise.all(SCANNED.map(walk))).flat()) {
  const text = await readFile(file, "utf8");
  if (!text.includes(MARKER)) continue;
  const rel = file.slice(file.indexOf("/src/") + 1);
  text.split("\n").forEach((line, i) => {
    if (!line.includes(MARKER)) return;
    hits.push({ file: rel, line: i + 1, text: line.trim() });
    if (file.includes("/content/projects/") && line.trimStart().startsWith("tagline:")) {
      withheld.push(rel.split("/").pop()!.replace(/\.md$/, ""));
    }
    // A job needs a real start_date and summary to reach the timeline.
    if (file.endsWith("jobs.json") && /"(start_date|summary)":/.test(line)) {
      const owner = text
        .slice(0, text.indexOf(line))
        .match(/"job_id": "([^"]+)"(?![\s\S]*"job_id")/);
      if (owner && !withheldJobs.includes(owner[1])) withheldJobs.push(owner[1]);
    }
  });
}

if (hits.length === 0) {
  console.log("✓ no outstanding placeholders");
  process.exit(0);
}

console.log(`${hits.length} outstanding placeholder(s):\n`);
for (const hit of hits) {
  console.log(`  ${hit.file}:${hit.line}`);
  console.log(`    ${hit.text.slice(0, 120)}`);
}

if (withheld.length > 0) {
  console.log(
    `\n⚠ projects withheld from the site (unfilled tagline): ${withheld.join(", ")}\n` +
      `  These render nowhere until their tagline is written.`,
  );
}

if (withheldJobs.length > 0) {
  console.log(
    `\n⚠ jobs withheld from /experience (unfilled dates or summary): ${withheldJobs.join(", ")}\n` +
      `  They still count as evidence for their technologies, but the timeline skips them.`,
  );
}

process.exit(1);
