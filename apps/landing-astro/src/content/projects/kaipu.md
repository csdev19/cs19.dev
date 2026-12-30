---
title: "Kaipu Record"
slug: "kaipu"
tagline: "A local-first desktop screen recorder that captures system audio, with no account and no watermark."
blurb: "Local-first screen recorder. No account, no watermark."
group: "desktop"
status: "beta"
kind: "own-product"
url: "https://kaipu.app"
year: 2026
lastActive: 2026
role: "Design, architecture and development"
stack:
  - lang-ts
  - fe-electron
  - fe-react
  - fe-tanstack-start
  - state-tanstack-query
  - state-tanstack-router
  - style-tailwind
  - style-shadcn
  - be-bun
  - be-hono
  - be-better-auth
  - api-orpc
  - db-drizzle
  - db-neon
  - db-postgresql
  - lang-sql
  - cloud-cloudflare
  - cicd-turborepo
  - ai-whisper
  - ai-openai
  - ai-anthropic
  - api-rest
  - fe-astro
highlights:
  - "No FFmpeg anywhere in the app — capture, encode and muxing all run through mediabunny over the WebCodecs API."
  - "Writes a real, seekable MP4 (H.264/AAC) to disk while the recording is still running, instead of patching a broken file afterwards."
  - "Dropped 50–80 MB of per-platform native binaries and ~250 lines of binary-resolution code by removing the FFmpeg dependency."
  - "Local-first, Obsidian-style: recordings are plain MP4s in a folder you choose, with app metadata in a hidden `.kaipu/` folder inside it."
  - "Screen, system audio, microphone and a floating camera bubble in a single take, started from a global shortcut."
order: 1
---

Highlights above are drawn from
[recording the screen in Electron without FFmpeg](/blog/mediabunny-electron-screen-recording/).
