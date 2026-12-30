/**
 * Generates the branded social preview images into `public/og/`.
 *
 * Run manually (`bun run generate-og`) and commit the output — the images only
 * change when the page titles do. Deliberately outside the Astro build:
 * astro-og-canvas and anything else that rasterises during the build fails
 * under the Cloudflare adapter's prerender server, which has no Node fs.
 *
 * Blog posts do not appear here — they already use their own hero image as the
 * social preview, which is better than a generated card.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(HERE, "..", "public", "og");

const WIDTH = 1200;
const HEIGHT = 630;

/** Arial on macOS, Liberation Sans (same metrics) on Linux. */
const FONT_DIR =
  process.platform === "darwin"
    ? "/System/Library/Fonts/Supplemental"
    : "/usr/share/fonts/liberation-sans-fonts";
const [FONT_REGULAR, FONT_BOLD] = (
  process.platform === "darwin"
    ? ["Arial.ttf", "Arial Bold.ttf"]
    : ["LiberationSans-Regular.ttf", "LiberationSans-Bold.ttf"]
).map((file) => join(FONT_DIR, file)) as [string, string];

interface Card {
  file: string;
  title: string;
  description: string;
}

const CARDS: Card[] = [
  {
    file: "default",
    title: "Cristian",
    description: "Senior full-stack developer. Products, client work, and the stack behind them.",
  },
  {
    file: "projects",
    title: "Projects",
    description: "Products designed and built end to end under Niway.",
  },
  {
    file: "technologies",
    title: "Technologies",
    description: "The current stack, and everything else — each linked to the work behind it.",
  },
  {
    file: "experience",
    title: "Experience",
    description: "Roles, teams, and what shipped in each of them.",
  },
  {
    file: "blog",
    title: "Blog",
    description: "Building products, shipping code, sharing what I learn.",
  },
];

/** Satori takes a React-element-shaped object; no JSX needed for five cards. */
function card({ title, description }: Card) {
  const el = (type: string, props: Record<string, unknown>) => ({
    type,
    props,
    key: null,
  });

  return el("div", {
    style: {
      width: WIDTH,
      height: HEIGHT,
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      background: "linear-gradient(135deg, #0c1224 0%, #1e0c28 100%)",
      borderLeft: "16px solid #FF338F",
      padding: "72px",
      fontFamily: "Inter",
    },
    children: [
      el("div", {
        style: { display: "flex", flexDirection: "column" },
        children: [
          el("div", {
            style: { fontSize: 68, fontWeight: 700, color: "#ffffff", lineHeight: 1.1 },
            children: title,
          }),
          el("div", {
            style: {
              fontSize: 30,
              color: "#c8c8d2",
              lineHeight: 1.4,
              marginTop: 24,
              maxWidth: 900,
            },
            children: description,
          }),
        ],
      }),
      el("div", {
        style: { display: "flex", fontSize: 26, color: "#F6AE13", letterSpacing: 1 },
        children: "cs19.dev",
      }),
    ],
  });
}

const fonts = [
  {
    name: "Inter",
    data: await readFile(FONT_REGULAR),
    weight: 400 as const,
    style: "normal" as const,
  },
  {
    name: "Inter",
    data: await readFile(FONT_BOLD),
    weight: 700 as const,
    style: "normal" as const,
  },
];

await mkdir(OUT_DIR, { recursive: true });

for (const entry of CARDS) {
  const svg = await satori(card(entry) as never, { width: WIDTH, height: HEIGHT, fonts });
  const png = new Resvg(svg, { fitTo: { mode: "width", value: WIDTH } }).render().asPng();
  await writeFile(join(OUT_DIR, `${entry.file}.png`), png);
  console.log(`wrote public/og/${entry.file}.png`);
}
