---
title: "Rikchay"
slug: "rikchay"
tagline: "A native macOS menu-bar timer that keeps your Mac awake for exactly as long as you say."
blurb: "Menu bar timer that keeps your Mac awake. Native Swift."
group: "desktop"
origin: "Quechua: rikchay — to wake up."
status: "live"
kind: "own-product"
url: "https://rikchay.cs19.dev"
year: 2026
role: "Design, architecture and development"
stack:
  - lang-ts
  - fe-react
  - fe-tanstack-start
  - cloud-cloudflare
highlights:
  - "Native Swift app built on macOS power assertions — it never simulates input and never changes global system settings."
  - "Battery-aware: on battery a session stops when the charge drops below the cutoff, and starting below it is blocked."
  - "No Dock icon, no network, no account — it only speaks up when a session is about to end or the battery cutoff fires."
  - "The landing is a separate TanStack Start site on Cloudflare Workers, with product claims checked against the app's README."
order: 3
---
