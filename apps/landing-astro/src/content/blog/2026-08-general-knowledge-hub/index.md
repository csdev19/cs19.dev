---
title: "One repo every project reads from"
description: "Same architecture docs and Claude rules in six repos, drifting apart. The public knowledge hub I built instead, how projects link to it, what's still broken."
slug: "general-knowledge-hub"
pubDate: 2026-08-16
heroImage: "./cover.png"
heroAlt: "Diagram of several project repositories, each with an arrow pointing to a single central repository"
tags: ["building-in-public", "architecture"]
draft: false
---

Last night I ran an audit on this site's documentation folder and found nine dead links. They pointed to docs that had been deleted months ago — docs about Firebase cloud functions and an onboarding wizard that never existed in this project. They were copied in from another repo, along with the rest of the "standard" docs, and nobody ever went back to prune them.

That's the whole problem in one paragraph. This post is about how I stopped copying and started linking.

## The moment it broke

I work on more than six products at a time under [Niway](https://cs19.dev) — a finance tracker, a trip planner, a civic-data tool, a couple of others in earlier stages. They share a base: TypeScript end to end, TanStack Start or Expo on the front, Hono or Convex behind, Cloudflare Workers, Turborepo with Bun workspaces, DDD with hexagonal architecture where it earns its keep. And they share the _rules_: how to model a domain, how errors flow, how a shared package gets built, how CI is wired.

For a long time every one of those repos carried its own copy of that knowledge. An `apps/documentation` folder with the architecture guides, a `CLAUDE.md` with the rules for the agent, a `.claude/` folder with the skills. Reasonable with two projects. At six, this is what happened over and over:

1. I hit a real bug in project A — say, a Tailwind v4 cascade issue that only shows in production.
2. I dig for a day, understand it, and document it properly in project A.
3. Projects B through F still have the old, wrong (or missing) doc.
4. Three weeks later I hit the same bug in project D and rediscover it from scratch, because the doc lives in a repo I'm not currently looking at.

The fix didn't travel. Knowledge was pinned to wherever it was discovered.

```mermaid
flowchart LR
  subgraph v1 [v1 — docs copied into every project]
    direction TB
    A["project A<br/>docs/ + CLAUDE.md<br/><b>fixed ✔</b>"]
    B["project B<br/>docs/ + CLAUDE.md<br/>stale"]
    C["project C<br/>docs/ + CLAUDE.md<br/>stale"]
    D["project D<br/>docs/ + CLAUDE.md<br/>rediscovers the bug"]
  end
  A -. "nothing carries the fix" .-> B
  A -. "nothing carries the fix" .-> C
  A -. "nothing carries the fix" .-> D
```

## Why it hurts more now

This used to be ordinary documentation debt — annoying, survivable. What changed is that I don't only write docs for future me anymore. I write them for the agent sitting in my terminal.

A `CLAUDE.md` is not passive documentation. It's an instruction set. When Claude Code opens a repo, it reads that file and _acts_ on it. So a stale rule isn't a stale rule; it's an agent confidently executing last quarter's decision. And it compounds: agents copy what they see. A doc that says "put the repository implementation in `packages/db`" when the convention moved to `infra-*` months ago doesn't just misinform — it seeds the old pattern into new code, one generation at a time.

Six repos, six slightly different versions of the truth, six agents each certain they're following the rules. That's not a documentation problem anymore. It's a correctness problem.

## v1: docs inside every project

To be fair to past me, v1 was the right call at the start. Docs next to code, one clone gets you everything, no external dependency. Astro Starlight sites per repo, nicely organized, searchable.

Where it scaled badly:

- **Copy-paste as the distribution mechanism.** New project → copy the docs folder → the copy immediately starts diverging.
- **No pruning.** The copy drags along docs for stacks the new project didn't choose. Elysia docs in a Hono-only project. Firebase docs in a static site. (See: nine dead links.)
- **Discoveries stayed local.** The good stuff — the hard-won gotchas — never made it back to the other repos unless I remembered to port it by hand. I didn't.

## v2: one public repo everyone links to

On July 10 I sat down with Claude, wrote a design spec, and started migrating. The result is [`csdev19/general-knowledge`](https://github.com/csdev19/general-knowledge): a plain-Markdown repo, no build, readable on GitHub. Five weeks in it's 96 files across 11 topics, and it's already the thing every new project points at.

The design has two layers.

**Layer A — flat knowledge by topic.** The source of truth. Mostly stack-agnostic, one folder per concern, each with its own `README.md` index:

```
general-knowledge/
├── architecture/     # DDD + hexagonal, bounded contexts, shared kernel,
│                     # repository pattern, ADRs, observability
├── error-handling/   # Result types, response helpers, error handlers
├── web/              # TanStack Start, data loading, server functions, shared UI package
├── api/              # Hono + oRPC on Workers, api-contract pattern, auth gotchas
├── convex/           # Convex as a reactive backend, Better Auth inside Convex
├── mobile/           # Expo: dev builds, Metro, build & install model, Google Maps
├── desktop/          # Electron: main/renderer/preload, typed IPC, local-first vault
├── infra/            # Domains, DNS, migrating a domain to Cloudflare Workers
├── monorepos/        # Turborepo + Bun, CI/CD per project, PR checks, release-please
├── packages/         # infra-* naming, src vs dist build strategy
├── conventions/      # schemas-first, backlog pattern, specs → plans, agent delegation
└── stacks/           # ← Layer B
```

**Layer B — stack recipes.** A `stacks/<name>.md` file does _not_ contain knowledge. It's a reading list: one paragraph on when to use the stack, an ordered list of links into Layer A, and three to five assembly notes specific to wiring that stack together. `fullstack-hono-orpc` is the default; `fullstack-convex`, `mobile-expo`, `desktop-electron`, `service-only-hono` cover the rest.

And here's the part that makes it work — **how a project references it.** No submodule, no symlink, no package. A project's `CLAUDE.md` and `README.md` link to the hub by public URL and explicitly say what _not_ to re-document locally. This is lifted from a real project:

```markdown
## Knowledge

Reusable, product-agnostic knowledge is **not** duplicated in this file — it lives in the
[general-knowledge hub](https://github.com/csdev19/general-knowledge). Read the stack recipes;
each is an ordered reading list into the flat topic docs:

- **[stacks/fullstack-convex](https://github.com/csdev19/general-knowledge/blob/main/stacks/fullstack-convex.md)**
- **[stacks/mobile-expo](https://github.com/csdev19/general-knowledge/blob/main/stacks/mobile-expo.md)**

These general topics are covered by the hub (don't re-document them here):

- **Architecture & the dependency rule** — architecture/ (`domain <- application <- infra-*`)
- **Convex + auth** — convex/ (the two URLs, reactive `useQuery`, Better Auth hosted in Convex)
- **Cloudflare Wrangler & env config** — monorepos/wrangler-env-config.md

## Project-specific rules
...
```

That's why the repo is public. Not for an audience — so that any project, any collaborator, and any agent can read it with zero auth. Claude Code fetches the URL when it needs the detail; a human clicks it. The project's own `CLAUDE.md` shrinks down to what is genuinely specific to that product.

## The loop, with a real example

The Tailwind bug from step 1 above is real. On April 7 I found it in _this_ site: my shared UI package was running its own Tailwind compilation, the consuming app ran another, and the two `@layer utilities` blocks broke the cascade so that `hidden md:flex` stayed hidden on desktop — in production only. I fixed it, wrote an ADR in this repo, moved on.

In July, while migrating docs into the hub, that ADR became [`web/tailwind-v4-split-css-cascade.md`](https://github.com/csdev19/general-knowledge/blob/main/web/tailwind-v4-split-css-cascade.md): product names stripped, symptom → root cause → fix, plus a block of search keywords so a future me (or agent) with only the symptom can find it. Every project that consumes a shared UI package now inherits that doc through its stack recipe. The next time this bites, nobody digs for a day.

Same story with the domain migration runbook (born moving `cs19.dev` to Workers and tripping over inherited parking DNS records) and the Better Auth cross-origin gotcha. Discovered once, generalized once, linked everywhere.

That's the loop v1 never had: **project → hub → every other project.**

```mermaid
flowchart LR
  A["cs19.dev<br/>Apr 7 — Tailwind v4 cascade bug<br/>ADR written locally"] -->|"generalize:<br/>strip product names, add search keywords"| H
  H[("general-knowledge<br/>web/tailwind-v4-split-css-cascade.md")]
  H -->|"stacks/fullstack-hono-orpc"| P1["rakoi"]
  H -->|"stacks/fullstack-convex"| P2["language-cards"]
  H -->|"stacks/mobile-expo"| P3["next project"]
```

## The rules that make it work

The hub has its own `CLAUDE.md`, and it's short. The rules that matter:

- **Never duplicate across docs.** One doc owns a topic; everyone else links to it. If two docs need the same explanation, one of them is wrong.
- **Generalize on the way in.** Product names appear only as marked examples. The pattern, the _why_, and the code shape are what get kept.
- **Record decisions, not APIs.** What was chosen, what was rejected, and why — the part a reader can't reconstruct from the code.
- **Every new doc gets an index row.** In its folder's README, and in the root README if it's worth adopting from day one.
- **English only.** Everything written into the repo, even when the conversation that produced it happened in Spanish. Terms of art are English anyway, mixed files are the worst outcome, and — again — agents copy what they see.

## What's broken or unfinished

I don't think this is _the_ way. It's the way I found, and it makes me measurably faster. But writing this post made me audit it, and here's what doesn't hold up yet:

- **Links point at `main`.** There's no versioning. When I rewrite a doc in the hub, every project's context changes silently. For a human that's fine; for an agent following instructions it's a moving target. I don't have a good answer yet — tagging releases of a docs repo feels heavy, pinning URLs to commits feels brittle.
- **I can't see who consumes what.** Nothing tells me which projects link to which doc. If I deprecate one, I find out by breaking something.
- **The flow back into the hub is manual.** A discovery in a project becomes a hub doc only when I remember to port it. That's exactly the failure mode of v1, just less frequent because there's now one obvious place to put things.
- **The template isn't rewired yet.** The spec's last phase — slimming the monorepo template's own docs and having `bun run customize` print the chosen stack's hub link — is still pending.
- **The English-only migration is half done.** The rule exists; the older Spanish docs are still being translated.

If you've solved any of these — especially the versioning one — I'd genuinely like to hear it.

## What's next

The other half of this setup is the monorepo template that consumes the hub: why I built my own instead of using something like better-t-stack, and what "clone, set env vars, push, it deploys" actually takes. That's the next post.

Until then, the hub is at [github.com/csdev19/general-knowledge](https://github.com/csdev19/general-knowledge). Steal whatever's useful. If it helps one person organize their six repos, that's a good outcome.
