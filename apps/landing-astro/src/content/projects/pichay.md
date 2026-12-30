---
title: "Pichay"
slug: "pichay"
tagline: "A macOS app that shows what silently fills a developer's disk — caches, node_modules, build output — and frees it safely."
blurb: "Finds what silently fills a developer's disk, and frees it."
group: "developer-tools"
origin: "Quechua: pichay — to sweep."
status: "beta"
kind: "own-product"
url: "https://pichay.cs19.dev"
year: 2026
role: "Design, architecture and development"
stack:
  - lang-ts
  - fe-react
  - fe-tanstack-start
  - cloud-cloudflare
highlights:
  - "Native SwiftUI app over a Swift core that also ships as a `mac-cleaner` CLI."
  - "A build folder only counts when its project's marker sits next to it, so a stray `target` or `bin` is left alone."
  - "Every item carries a risk level — safe, review or careful — and output that git tracks is reported, never deleted."
  - "Covers JavaScript, Apple, JVM, .NET, Python and more, plus global package caches, Docker, simulators and emulators."
order: 4
---
