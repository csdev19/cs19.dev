/**
 * Renders ```mermaid fences on blog posts, client-side and lazily.
 *
 * `astro.config.mjs` excludes `mermaid` from Shiki so the fence arrives as
 * `<pre><code class="language-mermaid">source</code></pre>`. This script swaps
 * each one for an inline SVG in the site's colors. Mermaid (~1MB) is only
 * downloaded on pages that actually use it.
 */

const SELECTOR = "pre > code.language-mermaid";

const ink = "#f4f4f5";
const inkSoft = "#9a9aa6";
const panel = "#101014";
const well = "#0b0b0e";
const line = "#3a3a42";
const pink = "#ff338f";
const amber = "#f6ae13";

const themeVariables = {
  fontSize: "13px",
  background: "transparent",
  primaryColor: panel,
  primaryTextColor: ink,
  primaryBorderColor: pink,
  secondaryColor: well,
  secondaryTextColor: ink,
  secondaryBorderColor: line,
  tertiaryColor: well,
  tertiaryTextColor: ink,
  tertiaryBorderColor: line,
  lineColor: inkSoft,
  textColor: ink,
  mainBkg: panel,
  nodeBorder: pink,
  clusterBkg: well,
  clusterBorder: line,
  edgeLabelBackground: "#09090b",
  titleColor: ink,
  actorBkg: panel,
  actorBorder: pink,
  actorTextColor: ink,
  signalColor: inkSoft,
  signalTextColor: ink,
  noteBkgColor: panel,
  noteBorderColor: amber,
  noteTextColor: ink,
};

interface Diagram {
  source: string;
  container: HTMLElement;
}

/** Replace the raw <pre> blocks with empty containers for the SVGs. */
function collectDiagrams(): Diagram[] {
  return [...document.querySelectorAll<HTMLElement>(SELECTOR)].flatMap((code) => {
    const pre = code.parentElement;
    if (!pre) return [];
    const container = document.createElement("div");
    container.className = "mermaid-diagram";
    // It scrolls sideways when wide, so the keyboard has to reach it.
    container.tabIndex = 0;
    container.setAttribute("role", "region");
    container.setAttribute("aria-label", "Diagram");
    pre.replaceWith(container);
    return [{ source: code.textContent ?? "", container }];
  });
}

/** Put the source back, so a diagram that cannot be drawn can still be read. */
function showSource({ source, container }: Diagram) {
  const pre = document.createElement("pre");
  pre.textContent = source;
  container.replaceChildren(pre);
}

async function renderAll(diagrams: Diagram[]) {
  // Mermaid sizes each box from its measured label, so the font has to be there first.
  const [{ default: mermaid }] = await Promise.all([
    import("mermaid"),
    document.fonts.load("13px Inter"),
  ]);
  mermaid.initialize({
    startOnLoad: false,
    theme: "base",
    fontFamily: "Inter, sans-serif",
    themeVariables,
    // Natural size: shrinking a wide diagram to the column makes it unreadable.
    flowchart: { useMaxWidth: false },
    sequence: { useMaxWidth: false },
  });

  await Promise.all(
    diagrams.map(async (diagram, i) => {
      try {
        const { svg } = await mermaid.render(`mermaid-${i}`, diagram.source);
        diagram.container.innerHTML = svg;
      } catch (error) {
        showSource(diagram);
        console.error("[blog] mermaid render failed", error);
      }
    }),
  );
}

const diagrams = collectDiagrams();
if (diagrams.length > 0) {
  renderAll(diagrams).catch((error) => {
    diagrams.forEach(showSource);
    console.error("[blog] mermaid failed to load", error);
  });
}
