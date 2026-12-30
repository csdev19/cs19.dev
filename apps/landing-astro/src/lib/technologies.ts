import type { CollectionEntry } from "astro:content";
import { jobs, technologies as catalog, technologyCategories, getJob } from "../data";
import { getPublishedPosts, postUrl } from "./blog";
import { getProjects } from "./projects";

export type TechContext = "production" | "own-product" | "exploring";

export interface EvidenceRef {
  label: string;
  /**
   * Absent when the evidence is real but has no page to point at — a freelance
   * gig under an umbrella entry, a role still missing its dates. The card then
   * renders as plain text: still evidence, but not a link that goes nowhere.
   */
  href?: string;
  /** Secondary line — period for a role, year for a project. */
  detail?: string;
}

export interface Technology {
  /** Stable slug: "lang-ts", "fe-tanstack-start". */
  id: string;
  name: string;
  category: string;
  categoryTitle: string;
  description: string;
  /**
   * Where the technology has actually been used. Replaces the old
   * expert/advanced/intermediate badge, which was an unfalsifiable claim.
   */
  context: TechContext;
  /** Year of last real use. Undefined only for `exploring` entries. */
  lastUsed?: number;
  /** True when it is what Cristian would reach for on a new project today. */
  currentStack: boolean;
  /**
   * True only when the catalog explicitly says `"context": "exploring"`.
   * Absence of evidence is not the same as deliberately exploring something,
   * and only the deliberate case earns a place on the page.
   */
  declaredExploring: boolean;
  projects: EvidenceRef[];
  posts: EvidenceRef[];
  roles: EvidenceRef[];
}

/** A technology earns a place on the site only if it points at something real. */
export function hasEvidence(tech: Technology): boolean {
  return tech.projects.length > 0 || tech.posts.length > 0 || tech.roles.length > 0;
}

/**
 * Mirrors the filter in `getWorkExperience`: an entry needs a start date and a
 * summary before it appears in the timeline.
 */
function rendersOnExperience(job: { start_date?: string; summary?: string }): boolean {
  return Boolean(job.start_date && job.summary && !job.summary.includes("[COMPLETAR"));
}

const CURRENT_YEAR = new Date().getFullYear();

function jobYear(endDate: string | undefined): number | undefined {
  if (!endDate) return undefined;
  if (endDate === "present") return CURRENT_YEAR;
  const year = Number(endDate.split("-")[0]);
  return Number.isFinite(year) ? year : undefined;
}

function jobPeriod(job: { start_date?: string; end_date?: string }): string | undefined {
  if (!job.start_date) return undefined;
  const start = job.start_date.split("-")[0];
  const end = job.end_date === "present" ? "now" : job.end_date?.split("-")[0];
  return end && end !== start ? `${start}–${end}` : start;
}

/**
 * Joins the flat technology catalog against the projects collection, the blog
 * and the job history. `stack` on a project and `technologies` on a post are
 * the sources of truth; this builds the reverse index so nothing is
 * maintained twice.
 */
export async function getTechnologies(): Promise<Technology[]> {
  const projects = await getProjects();
  const posts = await getPublishedPosts();
  const categoryTitles = new Map(technologyCategories.map((c) => [c.id, c.title]));

  // `used_at` on the technology and `technology_ids` on the job are two
  // directions of the same relation, and they had drifted: 17 technologies
  // were used in jobs that never appeared in their own `used_at`. Taking the
  // union means only one side has to be maintained going forward.
  const jobsByTech = new Map<string, Set<string>>();
  for (const job of jobs) {
    for (const techId of ("technology_ids" in job && job.technology_ids) || []) {
      if (!jobsByTech.has(techId)) jobsByTech.set(techId, new Set());
      jobsByTech.get(techId)!.add(job.job_id);
    }
  }

  return catalog.map((tech): Technology => {
    const roleIds = [
      ...new Set([...(tech.used_at ?? []), ...(jobsByTech.get(tech.tech_id) ?? [])]),
    ];

    const roles: EvidenceRef[] = roleIds
      .map((jobId) => getJob(jobId))
      .filter((job): job is NonNullable<ReturnType<typeof getJob>> => Boolean(job))
      .map((job) => {
        // Link only to entries the timeline actually shows. A card pointing at
        // a page that does not list it is worse than a card with no link.
        const listed = rendersOnExperience(job);
        return {
          label: "client" in job && job.client ? `${job.company} / ${job.client}` : job.company,
          href: listed ? "/experience/" : undefined,
          detail: listed ? jobPeriod(job) : undefined,
        };
      });

    const techProjects = projects.filter((p) => p.data.stack.includes(tech.tech_id));
    const projectRefs: EvidenceRef[] = techProjects.map((p) => ({
      label: p.data.title,
      href: `/projects/${p.data.slug}/`,
      detail: String(p.data.lastActive ?? p.data.year),
    }));

    const postRefs: EvidenceRef[] = posts
      .filter((post: CollectionEntry<"blog">) =>
        (post.data.technologies ?? []).includes(tech.tech_id),
      )
      .map((post) => ({
        label: post.data.title,
        href: postUrl(post),
        detail: String(post.data.pubDate.getFullYear()),
      }));

    const years = [
      ...roleIds.map((id) => jobYear(getJob(id)?.end_date)),
      ...techProjects.map((p) => p.data.lastActive ?? p.data.year),
      ...postRefs.map((r) => Number(r.detail)),
    ].filter((y): y is number => typeof y === "number" && Number.isFinite(y));

    const declaredContext = (tech as { context?: TechContext }).context;
    const context: TechContext =
      declaredContext ??
      (roles.length > 0 ? "production" : projectRefs.length > 0 ? "own-product" : "exploring");

    return {
      id: tech.tech_id,
      name: tech.name,
      category: tech.category,
      categoryTitle: categoryTitles.get(tech.category) ?? tech.category,
      description: tech.description ?? "",
      context,
      lastUsed: years.length > 0 ? Math.max(...years) : undefined,
      currentStack: (tech as { current_stack?: boolean }).current_stack === true,
      declaredExploring: declaredContext === "exploring",
      projects: projectRefs,
      posts: postRefs,
      roles,
    };
  });
}

export interface TechnologyGroup {
  id: string;
  title: string;
  items: Technology[];
}

/** Groups by catalog category, preserving the catalog's category order. */
export function groupByCategory(items: Technology[]): TechnologyGroup[] {
  return technologyCategories
    .map((cat) => ({
      id: cat.id,
      title: cat.title,
      items: items.filter((t) => t.category === cat.id),
    }))
    .filter((group) => group.items.length > 0);
}

const CONTEXT_LABELS: Record<TechContext, string> = {
  production: "In production",
  "own-product": "Own product",
  exploring: "Exploring",
};

/** The badge text that replaced EXPERT / ADVANCED / INTERMEDIATE / PROFICIENT. */
export function contextBadge(tech: Technology): string {
  const label = CONTEXT_LABELS[tech.context];
  return tech.lastUsed ? `${label} · ${tech.lastUsed}` : label;
}
