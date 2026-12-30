import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

/**
 * Blog posts. One folder per post under `src/content/blog/YYYY-MM-slug/`
 * with an `index.md` and its co-located images. The public URL comes from
 * the `slug` field, never from the folder name.
 */
const blog = defineCollection({
  loader: glob({ pattern: "**/index.md", base: "./src/content/blog" }),
  schema: ({ image }) =>
    z.object({
      title: z.string().max(70),
      // Doubles as meta description and RSS summary — keep it SEO-sized.
      description: z.string().min(50).max(160),
      slug: z.string().regex(/^[a-z0-9-]+$/),
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      // Social preview only; the post page does not show it.
      heroImage: image(),
      heroAlt: z.string(),
      tags: z
        .array(z.string().regex(/^[a-z0-9-]+$/))
        .min(1)
        .max(5),
      // Niway product this post belongs to (e.g. "rakoi"), links the post to /projects/[slug].
      project: z.string().optional(),
      // `tech_id`s the post actually digs into. Feeds the evidence list on
      // /technologies/[id] — only add one when the post really covers it.
      technologies: z.array(z.string()).default([]),
      draft: z.boolean().default(false),
    }),
});

/**
 * Products and client work. One `.md` per project; the file body is optional
 * long-form context, everything the cards and the detail header need lives in
 * frontmatter.
 *
 * `stack` is the single source of truth for the technology ↔ project link —
 * `src/data` derives the reverse index from it, so nothing has to be kept in
 * sync by hand.
 *
 * Fields that could not be verified from the project's own repo or from a
 * published post are left out on purpose; the UI renders a visible
 * "[COMPLETAR: Cristian]" marker rather than a plausible guess.
 */
const projects = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/projects" }),
  schema: z.object({
    title: z.string(),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    /** One line: what it does. */
    tagline: z.string(),
    /** The same in a few words, for lists. Falls back to the tagline. */
    blurb: z.string().max(90).optional(),
    /** Which list it sits in on /projects/. */
    group: z.enum(["desktop", "developer-tools", "web"]),
    /** Meaning of the Quechua name. */
    origin: z.string().optional(),
    /** Omitted when unconfirmed — the UI flags the gap instead of guessing. */
    status: z.enum(["live", "beta", "wip", "archived", "concept"]).optional(),
    /** Own product vs. client work — they are read differently and shown apart. */
    kind: z.enum(["own-product", "client-work"]).default("own-product"),
    url: z.string().url().optional(),
    repo: z.string().url().optional(),
    /** Year work started. */
    year: z.number(),
    /** Year of the last commit, when it differs from `year`. */
    lastActive: z.number().optional(),
    role: z.string(),
    /** `tech_id`s from `src/data/technologies.json`. */
    stack: z.array(z.string()).default([]),
    highlights: z.array(z.string()).default([]),
    /** Place within its group on /projects/. */
    order: z.number().default(999),
  }),
});

export const collections = { blog, projects };
