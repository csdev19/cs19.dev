import personalData from "./personal.json";
import jobsData from "./jobs.json";
import technologiesData from "./technologies.json";
import accomplishmentsData from "./accomplishments.json";
import stackMatchingData from "./stack-matching.json";
import uiMetadata from "./ui-metadata.json";

import type { EmploymentType, Proficiency, TechItem, TechCategory, WorkExperience } from "./types";

// ── Re-export types ──────────────────────────────────────────────
export type { EmploymentType, Proficiency, TechItem, TechCategory, WorkExperience };

// ── Raw data ─────────────────────────────────────────────────────
export const personal = personalData;
export const jobs = jobsData.jobs;
export const technologies = technologiesData.technologies;
export const technologyCategories = technologiesData.categories;
export const accomplishments = accomplishmentsData.accomplishments;
export const stackMatching = stackMatchingData.stack_matching;
export const ui = uiMetadata;

// ── UI constants (from ui-metadata.json) ─────────────────────────
export const techColors = uiMetadata.tech_colors as Record<string, string>;

// ── Helpers: lookup ──────────────────────────────────────────────
export function getJob(jobId: string) {
  return jobs.find((j) => j.job_id === jobId);
}

export function getTechColor(techName: string): string {
  return techColors[techName] ?? "#888";
}

// ── Helpers: derived data ────────────────────────────────────────

function toTechItem(tech: (typeof technologies)[number]): TechItem {
  return {
    id: tech.tech_id,
    name: tech.name,
    years: tech.years ?? "",
    level: (tech as { proficiency?: string }).proficiency?.toUpperCase() as Proficiency | undefined,
    color: getTechColor(tech.name),
  };
}

function formatPeriod(startDate: string, endDate: string): string {
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const [sy, sm] = startDate.split("-").map(Number);
  const start = `${months[sm - 1]} ${sy}`;
  if (endDate === "present") return `${start} – Present`;
  const [ey, em] = endDate.split("-").map(Number);
  return `${start} – ${months[em - 1]} ${ey}`;
}

function formatCompany(job: (typeof jobs)[number]): string {
  if ("client" in job && job.client) return `${job.company} / ${job.client}`;
  // The engagement type is a badge now — repeating it in the company name
  // duplicated the signal and made the string longer for no gain.
  return job.company;
}

const EMPLOYMENT_LABELS: Record<string, EmploymentType> = {
  "full-time": "Full-time",
  contractor: "Contractor",
  contract: "Contractor",
  freelance: "Freelance",
};

function getEmploymentType(job: (typeof jobs)[number]): EmploymentType {
  return EMPLOYMENT_LABELS[job.type] ?? "Contractor";
}

function getSubtitle(job: (typeof jobs)[number]): string | undefined {
  if (!("sub_jobs" in job) || !job.sub_jobs) return undefined;
  return job.sub_jobs
    .map((id) => getJob(id)?.company)
    .filter(Boolean)
    .join(" · ");
}

function collectHighlights(job: (typeof jobs)[number]): string[] {
  const items: string[] = [];
  if ("what_i_did" in job && job.what_i_did) {
    items.push(...job.what_i_did);
  }
  if ("sub_jobs" in job && job.sub_jobs) {
    for (const subId of job.sub_jobs) {
      const sub = getJob(subId);
      if (sub && "what_i_did" in sub && sub.what_i_did) {
        items.push(...sub.what_i_did);
      }
    }
  }
  return items;
}

function collectTechIds(job: (typeof jobs)[number]): string[] {
  const ids: string[] = [];
  if ("technology_ids" in job && job.technology_ids) {
    ids.push(...job.technology_ids);
  }
  if ("sub_jobs" in job && job.sub_jobs) {
    for (const subId of job.sub_jobs) {
      const sub = getJob(subId);
      if (sub && "technology_ids" in sub && sub.technology_ids) {
        ids.push(...sub.technology_ids);
      }
    }
  }
  return [...new Set(ids)];
}

const UNFILLED = "[COMPLETAR";

/** A field still holding an author placeholder is not a value. */
function filled(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && !value.includes(UNFILLED);
}

/**
 * Timeline-ready work experience entries, most recent first.
 *
 * An entry with no start date or no summary is skipped, and so is one whose
 * fields are still placeholders — a stub can sit in the data as evidence for a
 * technology without rendering a row of "[COMPLETAR]" at a reader.
 */
export function getWorkExperience(): WorkExperience[] {
  return jobs
    .filter(
      (j): j is typeof j & { start_date: string; end_date: string; summary: string } =>
        "start_date" in j && filled(j.start_date) && "summary" in j && filled(j.summary),
    )
    .sort((a, b) => b.start_date.localeCompare(a.start_date))
    .map((job) => {
      const techIds = collectTechIds(job);
      const techs = techIds
        .map((id) => technologies.find((t) => t.tech_id === id))
        .filter(Boolean)
        .map((t) => toTechItem(t!));

      return {
        id: job.job_id,
        role: job.role,
        company: formatCompany(job),
        subtitle: getSubtitle(job),
        period: formatPeriod(job.start_date, job.end_date),
        employmentType: getEmploymentType(job),
        isCurrent: job.end_date === "present",
        description: job.summary,
        highlights: collectHighlights(job),
        technologies: techs,
      };
    });
}

// ── Helpers: job-level queries ───────────────────────────────────
export function getTechnologiesForJob(jobId: string) {
  const job = getJob(jobId);
  if (!job || !("technology_ids" in job) || !job.technology_ids) return [];
  return technologies.filter((t) => job.technology_ids!.includes(t.tech_id));
}

export function getTechnologiesByCategory(categoryId: string) {
  return technologies.filter((t) => t.category === categoryId);
}

export function matchRole(keywords: string[]) {
  const lowerKeywords = keywords.map((k) => k.toLowerCase());
  return stackMatching
    .filter((sm) => lowerKeywords.some((kw) => sm.role_keyword.toLowerCase().includes(kw)))
    .sort((a, b) => a.priority - b.priority);
}
