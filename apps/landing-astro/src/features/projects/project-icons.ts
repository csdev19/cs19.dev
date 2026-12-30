/**
 * Each product's own icon, copied from its repository and named by project slug.
 * Icons with a transparent margin are cropped so they all fill the same tile.
 */
const FILES = import.meta.glob<string>("../../assets/project-icons/*.{svg,png}", {
  eager: true,
  query: "?url",
  import: "default",
});

const ICON_SRC = new Map(
  Object.entries(FILES).map(([file, src]) => [file.replace(/^.*\/|\.\w+$/g, ""), src]),
);

/** Products that have no icon of their own yet: a stroke path on a 22×22 grid. */
const PLACEHOLDER_PATHS: Record<string, string> = {
  winku:
    "M9 13l4-4M8 9.5 5.5 12a3.2 3.2 0 0 0 4.5 4.5L12.5 14M14 12.5l2.5-2.5A3.2 3.2 0 0 0 12 5.5L9.5 8",
  rikuchiy: "M3 8l8-5 8 5ZM5.5 8v8M11 8v8M16.5 8v8M3 18.5h16",
  sentir: "M11 18.5 4.2 11.7a4.2 4.2 0 0 1 0-6 4.2 4.2 0 0 1 6 0l.8.8.8-.8a4.2 4.2 0 0 1 6 6Z",
};

const FALLBACK_PATH = "M4 4h14v14H4Z";

export function projectIconSrc(slug: string): string | undefined {
  return ICON_SRC.get(slug);
}

export function placeholderIconPath(slug: string): string {
  return PLACEHOLDER_PATHS[slug] ?? FALLBACK_PATH;
}
