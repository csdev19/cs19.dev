---
title: "Diagram Generator"
slug: "diagram-generator"
tagline: "Architecture diagrams as data — describe a system, get a diagram you can drag, and export the SVG or PNG."
blurb: "Architecture diagrams as data. Drag them, export SVG or PNG."
group: "developer-tools"
status: "live"
kind: "own-product"
url: "https://diagrams.cs19.dev"
year: 2026
lastActive: 2026
role: "Design, architecture and development"
stack:
  - lang-ts
  - fe-react
  - fe-tanstack-start
  - state-tanstack-router
  - style-tailwind
  - be-bun
  - cicd-turborepo
  - cloud-cloudflare
  - test-vitest
  - fe-astro
highlights:
  - "A diagram is a JSON document, not a drawing — one renderer turns it into SVG, so the editor's canvas and the exported PNG cannot disagree."
  - "The document separates what the architecture *is* from where things sit, which is what lets a model answer with architecture alone and still get an editable diagram."
  - "Positions are derived from the topology rather than typed: the main request path reads left to right and side channels drop into a band below it."
  - "The renderer is a pure string builder — no React, no DOM — so the same function runs inside a Cloudflare Worker and in the browser."
  - "The canvas is hand-written rather than built on a node-graph library, which is what keeps the server-rendered PNG identical to what the editor shows."
order: 5
---
