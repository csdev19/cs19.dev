---
title: "MyPets"
slug: "mypets"
tagline: "A pixel-art cat that lives on your macOS desktop — it walks, blinks, naps and reacts when you click it."
blurb: "A pixel-art cat that lives on your Mac and naps while you type."
group: "desktop"
status: "wip"
kind: "own-product"
url: "https://mypets.cs19.dev"
year: 2026
role: "Design, architecture and development"
stack:
  - lang-ts
  - fe-react
  - fe-tanstack-start
  - cloud-cloudflare
highlights:
  - "Native SwiftUI menu-bar app; the cat never takes focus, so you keep typing."
  - "Each feature is a bounded context split into SwiftPM targets, so breaking the layering does not compile."
  - "Release pipeline to a signed, notarized DMG with Sparkle updates — the first public release is not out yet."
order: 5
---
