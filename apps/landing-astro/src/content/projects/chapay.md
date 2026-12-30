---
title: "chapay"
slug: "chapay"
tagline: "A macOS menu-bar app that shows which process holds each port and stops the one you point at, safely."
blurb: "Shows which process holds each port, and stops it safely."
group: "developer-tools"
origin: "Quechua for “to watch, to guard”."
status: "live"
kind: "own-product"
url: "https://chapay.cs19.dev"
repo: "https://github.com/csdev19/port-watcher"
year: 2026
role: "Design, architecture and development"
stack:
  - lang-rust
  - fe-tauri
  - lang-ts
  - fe-react
  - state-tanstack-query
  - style-css-modules
  - test-vitest
  - fe-tanstack-start
  - fe-astro
  - be-bun
  - cicd-turborepo
  - cicd-github-actions
  - cloud-cloudflare
highlights:
  - "Kills by port without the `lsof | xargs kill -9` footgun: only listening processes, and only after re-checking that the PID still belongs to the same process."
  - "Refuses other users' and system processes in the Rust core, not just in the UI, and sends SIGTERM before SIGKILL."
  - "Names every listener — Vite, Next.js, Wrangler, Postgres — and the project folder that started it."
  - "Opens over full-screen apps as a non-activating macOS panel, placed correctly across Retina and 1x displays."
  - "Signed and notarized DMGs for Apple silicon and Intel, released by release-please to Cloudflare R2."
order: 3
---
