/**
 * Specialized CV Generator — produces 2-page .docx CVs from JSON data.
 *
 * Usage:
 *   bun run scripts/generate-cv.ts frontend
 *   bun run scripts/generate-cv.ts backend
 *   bun run scripts/generate-cv.ts fullstack
 *   bun run scripts/generate-cv.ts all          # generates all 3
 *
 * Full name, phone and LinkedIn come from `.env` (see `.env.example`) and are left
 * out when unset; without `CV_EMAIL` the CV shows the public email. The output is git-ignored because it may contain them.
 */

import { mkdirSync, writeFileSync } from "fs";
import { resolve, dirname } from "path";
import { generateCvBuffer, type CvProfileKey } from "../src/lib/cv-builder";

const arg = process.argv[2] || "all";
const outputDir = resolve(dirname(new URL(import.meta.url).pathname), "../cv");
const profiles: CvProfileKey[] =
  arg === "all" ? ["frontend", "backend", "fullstack"] : [arg as CvProfileKey];

const contact = {
  fullName: process.env.CV_FULL_NAME,
  phone: process.env.CV_PHONE,
  email: process.env.CV_EMAIL,
  linkedin: process.env.CV_LINKEDIN,
};

mkdirSync(outputDir, { recursive: true });

for (const profileKey of profiles) {
  const buffer = await generateCvBuffer(profileKey, contact);
  const path = `${outputDir}/cv-${profileKey}.docx`;
  writeFileSync(path, buffer);
  console.log(`Generated: ${path}`);
}
