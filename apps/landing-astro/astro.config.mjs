// @ts-check
import { readdirSync, readFileSync } from "node:fs";

import { defineConfig } from "astro/config";

import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";

// The Cloudflare adapter spins a workerd runner in `astro dev`, and that runner
// loads React through a second dependency-optimizer pass: React ends up
// pre-bundled under one `?v=` hash and react-dom/server under another, so the
// two are distinct module instances and every hook in an island throws
// "Invalid hook call ... more than one copy of React".
//
// The adapter is only needed to emit the Cloudflare build output. Every route
// here is prerendered — there is no server route for workerd to run — so dev
// skips it and uses Astro's own Node server instead. `astro build` is
// unaffected and still produces exactly the same Cloudflare output.
const isDev = process.argv.includes("dev");

/**
 * With the Cloudflare adapter, a page that throws while prerendering is logged,
 * written out empty, and the build still exits 0. This makes it fail instead.
 *
 * @type {import("astro").AstroIntegration}
 */
const failOnBrokenPage = {
  name: "fail-on-broken-page",
  hooks: {
    "astro:build:done": ({ dir }) => {
      const broken = readdirSync(dir, { recursive: true, encoding: "utf8" })
        .filter((file) => file.endsWith(".html"))
        .filter((file) => !readFileSync(new URL(file, dir), "utf8").includes("</html>"));
      if (broken.length > 0) throw new Error(`Pages did not render: ${broken.join(", ")}`);
    },
  },
};

// https://astro.build/config
export default defineConfig({
  // Required for canonical URLs, RSS, sitemap and absolute OG images.
  site: "https://cs19.dev",
  // "compile": optimize images at build time (sharp) and ship them as static
  // files. The default "cloudflare-binding" serves images through a runtime
  // /_image endpoint that needs an IMAGES binding — this site is static assets
  // only, so that endpoint 404s in production.
  ...(isDev ? {} : { adapter: cloudflare({ imageService: "compile" }) }),
  integrations: [react(), sitemap(), failOnBrokenPage],
  // The home page introduces the author now; keep old links to /about working.
  redirects: { "/about": "/" },

  markdown: {
    // Token colors come from the --astro-code-* variables in global.css.
    shikiConfig: { theme: "css-variables" },
    // Leave ```mermaid fences as plain <pre><code> so the client renderer
    // (features/blog/mermaid-client.ts) can pick them up.
    syntaxHighlight: { type: "shiki", excludeLangs: ["mermaid"] },
  },

  vite: {
    plugins: [tailwindcss(), tsconfigPaths()],
  },
});
