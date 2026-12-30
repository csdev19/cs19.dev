import { getCollection, type CollectionEntry } from "astro:content";
import { technologies as catalog } from "../data";
import { getPublishedPosts, postUrl, type BlogPost } from "./blog";

export type Project = CollectionEntry<"projects">;

export type ProjectStatus = NonNullable<Project["data"]["status"]>;

export const STATUS_LABEL: Record<ProjectStatus, string> = {
  live: "live",
  beta: "beta",
  wip: "building",
  archived: "archived",
  concept: "in design",
};

export type ProjectGroup = Project["data"]["group"];

/** The lists on /projects/, in the order they appear. */
export const PROJECT_GROUPS: { id: ProjectGroup; name: string }[] = [
  { id: "desktop", name: "Desktop" },
  { id: "developer-tools", name: "Developer tools" },
  { id: "web", name: "Web" },
];

const PLACEHOLDER = "[COMPLETAR";

/** True when a field still carries an unresolved author placeholder. */
export function isPlaceholder(value: string | undefined): boolean {
  return typeof value === "string" && value.includes(PLACEHOLDER);
}

/**
 * Drops any optional value that is still a placeholder, so the page degrades
 * to "field absent" rather than rendering scaffolding at a visitor.
 */
export function orNothing(value: string | undefined): string | undefined {
  return isPlaceholder(value) ? undefined : value;
}

/** Same, for the highlight list. */
export function realHighlights(items: string[]): string[] {
  return items.filter((item) => !isPlaceholder(item));
}

/**
 * Sorted by explicit `order` (its place within its group), then most recent first.
 *
 * A project whose tagline is still a placeholder has nothing to say yet, so it
 * is held back from the site entirely — the same idea as a draft post. Run
 * `bun run check-content` to see what is being withheld and why; a warning
 * logged here would not surface, because the prerender worker swallows it.
 */
export async function getProjects(): Promise<Project[]> {
  const all = await getCollection("projects");
  return all
    .filter((p) => !isPlaceholder(p.data.tagline))
    .sort((a, b) => a.data.order - b.data.order || b.data.year - a.data.year);
}

export function projectUrl(project: Project): string {
  return `/projects/${project.data.slug}/`;
}

export interface StackChip {
  id: string;
  name: string;
}

/** Resolves `tech_id`s to display names, dropping ids with no catalog entry. */
export function resolveStack(ids: string[]): StackChip[] {
  return ids
    .map((id) => catalog.find((t) => t.tech_id === id))
    .filter((t): t is (typeof catalog)[number] => Boolean(t))
    .map((t) => ({ id: t.tech_id, name: t.name }));
}

/** Posts that declared `project: "<slug>"` in their frontmatter. */
export async function getPostsForProject(
  slug: string,
): Promise<{ title: string; href: string; year: number }[]> {
  const posts = await getPublishedPosts();
  return posts
    .filter((post: BlogPost) => post.data.project === slug)
    .map((post) => ({
      title: post.data.title,
      href: postUrl(post),
      year: post.data.pubDate.getFullYear(),
    }));
}

/**
 * The home cards, in this order. Hand-picked rather than sorted: `order` is a
 * place within a group, and these four come from different groups. A slug that
 * is not published fails the build, so the grid never shrinks unnoticed.
 */
const HOME_PROJECTS = ["kaipu", "wachiman", "yui", "laqi"];

export async function getHomeProjects(): Promise<Project[]> {
  const projects = await getProjects();
  return HOME_PROJECTS.map((slug) => {
    const project = projects.find((p) => p.data.slug === slug);
    if (!project) throw new Error(`Home project "${slug}" is missing or has no tagline yet`);
    return project;
  });
}
