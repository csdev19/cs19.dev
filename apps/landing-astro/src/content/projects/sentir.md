---
title: "Sentir"
slug: "sentir"
tagline: "A mental-health journaling app for tracking how you feel over time — web, iOS and Android."
blurb: "A journal for how you feel over time."
group: "web"
status: "wip"
kind: "own-product"
year: 2026
role: "Design, architecture and development"
stack:
  - lang-ts
  - fe-react
  - fe-tanstack-start
  - state-tanstack-query
  - state-tanstack-router
  - state-tanstack-form
  - state-zustand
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
  - fe-react-native
  - fe-expo
  - fe-astro
  - test-vitest
  - test-playwright
  - api-rest
highlights:
  - "A shared domain package holds the moods catalog and the entry rules, so web and mobile cannot disagree about what a valid entry is."
  - "Mobile is Expo Router on the new architecture with Unistyles, sharing auth and the oRPC client with the web app."
  - "Journal, history and profile as the three surfaces, with onboarding kept separate from the app shell."
  - "One workspace ships web, iOS/Android, the API and the docs."
order: 5
---
