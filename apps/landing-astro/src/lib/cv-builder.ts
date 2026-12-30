/**
 * Shared CV builder — works in both Node.js (scripts) and browser (on-demand download).
 * Produces a docx Document from JSON data + profile key.
 */

import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  AlignmentType,
  BorderStyle,
  WidthType,
  LevelFormat,
  ExternalHyperlink,
  PageBreak,
} from "docx";

import personal from "../data/personal.json";
import jobsData from "../data/jobs.json";
import technologiesData from "../data/technologies.json";
import accomplishmentsData from "../data/accomplishments.json";
import cvProfiles from "../data/cv-profiles.json";

// ── Data ────────────────────────────────────────────────────────
const info = personal.personal_info;
const social = personal.social_links;
const jobs = jobsData.jobs as Array<Record<string, any>>;
const technologies = technologiesData.technologies as Array<Record<string, any>>;

// ── Helpers ─────────────────────────────────────────────────────
function getJob(id: string) {
  return jobs.find((j) => j.job_id === id);
}

function formatPeriod(start: string, end: string): string {
  const m = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const [sy, sm] = start.split("-").map(Number);
  const s = `${m[sm - 1]} ${sy}`;
  if (end === "present") return `${s} – Present`;
  const [ey, em] = end.split("-").map(Number);
  return `${s} – ${m[em - 1]} ${ey}`;
}

function formatCompany(job: Record<string, any>): string {
  if (job.client) return `${job.company} / ${job.client}`;
  return job.company;
}

function collectWhatIDid(job: Record<string, any>): string[] {
  const items: string[] = [];
  if (job.what_i_did) items.push(...job.what_i_did);
  if (job.sub_jobs) {
    for (const subId of job.sub_jobs) {
      const sub = getJob(subId);
      if (sub?.what_i_did) items.push(...sub.what_i_did);
    }
  }
  return items;
}

function filterHighlights(allHighlights: string[], keywords: string[], max: number): string[] {
  if (!keywords.length) return allHighlights.slice(0, max);
  const scored = allHighlights.map((h) => {
    const score = keywords.filter((kw) => h.toLowerCase().includes(kw.toLowerCase())).length;
    return { h, score };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, max).map((s) => s.h);
}

function collectJobTechNames(job: Record<string, any>, profileTechIds: string[]): string[] {
  const ids: string[] = [];
  if (job.technology_ids) ids.push(...job.technology_ids);
  if (job.sub_jobs) {
    for (const subId of job.sub_jobs) {
      const sub = getJob(subId);
      if (sub?.technology_ids) ids.push(...sub.technology_ids);
    }
  }
  const relevant = [...new Set(ids)].filter((id) => profileTechIds.includes(id));
  return relevant
    .map((id) => technologies.find((t) => t.tech_id === id)?.name)
    .filter(Boolean) as string[];
}

// Timeline jobs
const timelineJobs = jobs
  .filter((j) => j.start_date && j.summary)
  .sort((a, b) => b.start_date.localeCompare(a.start_date));

// ── DOCX constants ──────────────────────────────────────────────
const FONT = "Arial";
const PAGE_WIDTH = 12240;
const MARGIN = 1080;
const CW = PAGE_WIDTH - MARGIN * 2;

const noBorder = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const noBorders = { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder };
const thinBorder = { style: BorderStyle.SINGLE, size: 1, color: "000000" };
const thinBorders = { top: thinBorder, bottom: thinBorder, left: thinBorder, right: thinBorder };
const cm = { top: 40, bottom: 40, left: 80, right: 80 };

function t(str: string, opts: Record<string, any> = {}) {
  return new TextRun({
    text: str,
    font: FONT,
    size: opts.size ?? 18,
    bold: opts.bold ?? false,
    italics: opts.italics ?? false,
    color: opts.color ?? "000000",
    ...opts,
  });
}

function sectionTitle(title: string, size = 23) {
  return new Paragraph({
    spacing: { before: 200, after: 80 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 2, color: "000000", space: 3 } },
    children: [t(title, { size, bold: true })],
  });
}

// ── Build document for a profile ────────────────────────────────
export type CvProfileKey = "frontend" | "backend" | "fullstack";

export const CV_PROFILE_LABELS: Record<CvProfileKey, string> = {
  frontend: "Frontend",
  backend: "Backend",
  fullstack: "Fullstack",
};

/**
 * Contact details that never ship with the site. Only `scripts/generate-cv.ts`
 * passes them, read from the environment; the CV built in the browser omits them.
 */
export interface PrivateContact {
  fullName?: string;
  phone?: string;
  email?: string;
  linkedin?: string;
}

export function buildCV(profileKey: CvProfileKey, contact: PrivateContact = {}): Document {
  const profile = (cvProfiles.profiles as Record<string, any>)[profileKey];
  if (!profile) throw new Error(`Unknown profile: ${profileKey}`);

  // ── PAGE 1 ──────────────────────────────────────────────────

  // Header
  const headerTable = new Table({
    width: { size: CW, type: WidthType.DXA },
    columnWidths: [4800, 5280],
    rows: [
      new TableRow({
        children: [
          new TableCell({
            borders: thinBorders,
            width: { size: 4800, type: WidthType.DXA },
            margins: { top: 100, bottom: 100, left: 140, right: 140 },
            children: [
              new Paragraph({
                spacing: { after: 30 },
                children: [t(contact.fullName ?? info.display_name, { size: 28, bold: true })],
              }),
              new Paragraph({ children: [t(profile.title, { size: 22, color: "333333" })] }),
            ],
          }),
          new TableCell({
            borders: thinBorders,
            width: { size: 5280, type: WidthType.DXA },
            margins: { top: 100, bottom: 100, left: 140, right: 140 },
            children: [
              new Paragraph({
                spacing: { after: 10 },
                children: [t(`Located: ${info.location} ${info.timezone}`, { size: 17 })],
              }),
              ...(contact.phone
                ? [
                    new Paragraph({
                      spacing: { after: 10 },
                      children: [t(`Phone: ${contact.phone}`, { size: 17 })],
                    }),
                  ]
                : []),
              new Paragraph({
                spacing: { after: 10 },
                children: [
                  t("Social: ", { size: 17 }),
                  ...(contact.linkedin
                    ? [
                        new ExternalHyperlink({
                          link: contact.linkedin,
                          children: [t("LinkedIn", { size: 17, color: "0563C1", underline: {} })],
                        }),
                        t(" · ", { size: 17 }),
                      ]
                    : []),
                  new ExternalHyperlink({
                    link: social.github,
                    children: [t("GitHub", { size: 17, color: "0563C1", underline: {} })],
                  }),
                ],
              }),
              ...(contact.email
                ? [
                    new Paragraph({
                      spacing: { after: 10 },
                      children: [
                        t("Email: ", { size: 17 }),
                        new ExternalHyperlink({
                          link: `mailto:${contact.email}`,
                          children: [
                            t(contact.email, { size: 17, color: "0563C1", underline: {} }),
                          ],
                        }),
                      ],
                    }),
                  ]
                : []),
              new Paragraph({ children: [t(`Availability: ${info.availability}`, { size: 17 })] }),
            ],
          }),
        ],
      }),
    ],
  });

  // About Me
  const aboutMe = [
    sectionTitle("ABOUT ME"),
    new Paragraph({ spacing: { after: 80 }, children: [t(profile.about_me, { size: 19 })] }),
  ];

  // Tech Stack (filtered, 3-column)
  const filteredTechs = profile.tech_ids
    .map((id: string) => technologies.find((tech: any) => tech.tech_id === id))
    .filter(Boolean)
    .map((tech: any) => ({ name: tech.name, years: tech.years }));

  const cols = 3;
  const techRows: TableRow[] = [];
  for (let i = 0; i < filteredTechs.length; i += cols) {
    const cells: TableCell[] = [];
    for (let j = 0; j < cols; j++) {
      const tech = filteredTechs[i + j];
      cells.push(
        new TableCell({
          borders: noBorders,
          width: { size: Math.floor(CW / cols), type: WidthType.DXA },
          margins: { top: 30, bottom: 30, left: 80, right: 80 },
          children: [
            new Paragraph({
              children: tech
                ? [t(tech.name, { bold: true, size: 17 }), t(`: ${tech.years} yrs`, { size: 17 })]
                : [t("")],
            }),
          ],
        }),
      );
    }
    techRows.push(new TableRow({ children: cells }));
  }

  const techSection = [
    sectionTitle("TECH STACK"),
    new Table({
      width: { size: CW, type: WidthType.DXA },
      columnWidths: Array(cols).fill(Math.floor(CW / cols)),
      rows: techRows,
    }),
  ];

  // Key Contributions (filtered by profile tag from accomplishments)
  const allContributions = accomplishmentsData.accomplishments as Array<Record<string, any>>;
  const tag = profile.contribution_tag as string;
  const maxContribs = (profile.max_contributions as number) || 8;
  const filtered = allContributions.filter((a) => a.tags?.includes(tag));
  const selected = filtered.slice(0, maxContribs);

  const contributionsSection = [
    sectionTitle("KEY CONTRIBUTIONS"),
    ...selected.map(
      (a: any) =>
        new Paragraph({
          numbering: { reference: "bullets", level: 0 },
          spacing: { after: 60 },
          children: [
            t(a.text, { size: 18 }),
            t(` — ${a.company}`, { italics: true, color: "555555", size: 17 }),
          ],
        }),
    ),
  ];

  // ── PAGE 2: WORK EXPERIENCE ─────────────────────────────────

  const workChildren: any[] = [
    new Paragraph({ children: [new PageBreak()] }),
    sectionTitle("WORK EXPERIENCE"),
  ];

  for (const job of timelineJobs) {
    const company = formatCompany(job);
    const period = formatPeriod(job.start_date, job.end_date);
    const maxHL = (profile.job_max_highlights as Record<string, number>)[job.job_id] ?? 3;
    const keywords =
      (profile.highlight_keywords_per_job as Record<string, string[]>)[job.job_id] ?? [];
    const allHL = collectWhatIDid(job);
    const highlights = filterHighlights(allHL, keywords, maxHL);
    const techNames = collectJobTechNames(job, profile.tech_ids);
    const subtitle =
      job.sub_jobs
        ?.map((id: string) => getJob(id)?.company)
        .filter(Boolean)
        .join(", ") || "";

    const rightChildren: any[] = [
      new Paragraph({ spacing: { after: 30 }, children: [t(job.summary, { size: 17 })] }),
    ];

    if (subtitle) {
      rightChildren.push(
        new Paragraph({
          spacing: { after: 20 },
          children: [
            t("Companies: ", { size: 16, bold: true }),
            t(subtitle, { size: 16, italics: true }),
          ],
        }),
      );
    }

    rightChildren.push(
      ...highlights.map(
        (h) =>
          new Paragraph({
            numbering: { reference: "bullets", level: 0 },
            spacing: { after: 20 },
            children: [t(h, { size: 16 })],
          }),
      ),
    );

    if (techNames.length > 0) {
      rightChildren.push(
        new Paragraph({
          spacing: { before: 20 },
          children: [
            t("Tech stack: ", { bold: true, size: 16 }),
            t(techNames.join(", "), { size: 16, italics: true, color: "444444" }),
          ],
        }),
      );
    }

    workChildren.push(
      new Table({
        width: { size: CW, type: WidthType.DXA },
        columnWidths: [2600, 7480],
        rows: [
          new TableRow({
            children: [
              new TableCell({
                borders: noBorders,
                width: { size: 2600, type: WidthType.DXA },
                margins: cm,
                children: [
                  new Paragraph({ children: [t(company, { bold: true, size: 18 })] }),
                  new Paragraph({ children: [t(job.role, { size: 16, color: "555555" })] }),
                  new Paragraph({ children: [t(period, { size: 16, color: "777777" })] }),
                  ...(job.type === "contractor"
                    ? [
                        new Paragraph({
                          children: [t("Contractor", { size: 14, italics: true, color: "999999" })],
                        }),
                      ]
                    : []),
                ],
              }),
              new TableCell({
                borders: noBorders,
                width: { size: 7480, type: WidthType.DXA },
                margins: cm,
                children: rightChildren,
              }),
            ],
          }),
        ],
      }),
      new Paragraph({ spacing: { after: 120 }, children: [] }),
    );
  }

  // ── Assemble ────────────────────────────────────────────────
  return new Document({
    styles: { default: { document: { run: { font: FONT, size: 18 } } } },
    numbering: {
      config: [
        {
          reference: "bullets",
          levels: [
            {
              level: 0,
              format: LevelFormat.BULLET,
              text: "\u2022",
              alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: 440, hanging: 280 } } },
            },
          ],
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: PAGE_WIDTH, height: 15840 },
            margin: { top: MARGIN, right: MARGIN, bottom: MARGIN, left: MARGIN },
          },
        },
        children: [
          headerTable,
          ...aboutMe,
          ...techSection,
          ...contributionsSection,
          ...workChildren,
        ],
      },
    ],
  });
}

/** Generate a CV as a Blob (for browser download). */
export async function generateCvBlob(profileKey: CvProfileKey): Promise<Blob> {
  const doc = buildCV(profileKey);
  return Packer.toBlob(doc);
}

/** Generate a CV as a Buffer (for Node.js / scripts). */
export async function generateCvBuffer(
  profileKey: CvProfileKey,
  contact?: PrivateContact,
): Promise<Buffer> {
  const doc = buildCV(profileKey, contact);
  return Packer.toBuffer(doc) as Promise<Buffer>;
}
