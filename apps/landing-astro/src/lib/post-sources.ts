export interface PostSource {
  label: string;
  /** Where it lives: "owner/repo, pull request 734" or a hostname. */
  detail: string;
  url: string;
}

const MARKDOWN_LINK = /(?<!!)\[([^[\]]+)\]\((https?:\/\/[^)\s]+)(?:\s+"([^"]*)")?\)/g;

function decodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    // A bare "%" in a file name is not worth failing the build.
    return segment;
  }
}

/** Says where a URL points, or undefined when it is a home page rather than evidence. */
function describe(url: string): string | undefined {
  const { hostname, pathname } = new URL(url);
  const host = hostname.replace(/^www\./, "");
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length === 0) return undefined;
  if (host !== "github.com") return host;

  const [owner, repo, kind, ref, ...path] = parts;
  if (!kind || !ref) return undefined;
  const at = `${owner}/${repo}`;
  if (kind === "pull") return `${at}, pull request ${ref}`;
  if (kind === "issues") return `${at}, issue ${ref}`;
  if (kind === "commit") return `${at}, commit ${ref.slice(0, 7)}`;
  if (path.length > 0) return `${at}, ${decodeSegment(path[path.length - 1] ?? "")}`;
  return at;
}

/**
 * The evidence behind a post, listed under it: the deep links in its body.
 * Product home pages and bare repository links are the post's subject, not its
 * sources, so they are left out.
 */
export function getPostSources(body: string | undefined): PostSource[] {
  const text = (body ?? "").replace(/```[\s\S]*?```/g, " ").replace(/<!--[\s\S]*?-->/g, " ");
  const sources = new Map<string, PostSource>();
  for (const [, linkText = "", url = "", title] of text.matchAll(MARKDOWN_LINK)) {
    if (sources.has(url) || !URL.canParse(url)) continue;
    const detail = describe(url);
    if (!detail) continue;
    const plain = linkText.replace(/[`*_]/g, "").trim();
    // A footnote-style "[1](url)" says nothing in a list; use its title.
    const label = /^\d+$/.test(plain) ? (title ?? detail) : plain;
    sources.set(url, { label, detail, url });
  }
  return [...sources.values()];
}
