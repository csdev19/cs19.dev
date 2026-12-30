import { getCollection, type CollectionEntry } from "astro:content";

export type BlogPost = CollectionEntry<"blog">;

const WORDS_PER_MINUTE = 200;

/**
 * The single place that decides which posts are visible. Drafts render in
 * `astro dev` and are excluded from production builds, RSS and the sitemap.
 * Every collection read (index, post, tags, RSS, homepage) must go through here.
 */
export async function getPublishedPosts(): Promise<BlogPost[]> {
  const posts = await getCollection("blog", ({ data }) =>
    import.meta.env.PROD ? !data.draft : true,
  );
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function getAllTags(posts: BlogPost[]): string[] {
  const tags = new Set<string>();
  for (const post of posts) for (const tag of post.data.tags) tags.add(tag);
  return [...tags].sort();
}

export function postUrl(post: BlogPost): string {
  return `/blog/${post.data.slug}/`;
}

export function tagUrl(tag: string): string {
  return `/blog/tags/${tag}/`;
}

/** Tags whose words are not plain English, spelled the way they are written. */
const TAG_LABELS = new Map([
  ["ai-code-review", "AI code review"],
  ["css", "CSS"],
  ["typescript", "TypeScript"],
]);

/** "building-in-public" → "Building in public". */
export function tagLabel(tag: string): string {
  const words = tag.replaceAll("-", " ");
  return TAG_LABELS.get(tag) ?? words.charAt(0).toUpperCase() + words.slice(1);
}

/** Word count over the raw markdown body; good enough for a "N min read" badge. */
export function readingTime(body: string | undefined): number {
  if (!body) return 1;
  const words = body
    .replace(/```[\s\S]*?```/g, " ") // code fences don't count as prose
    .replace(/<!--[\s\S]*?-->/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

export function formatDate(date: Date): string {
  // Frontmatter dates are UTC midnight; formatting them in a western local
  // timezone would show the day before.
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}
