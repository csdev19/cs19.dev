---
title: Blog
description: How posts are written, marked and checked
paths:
  - apps/landing-astro/src/content/blog
  - apps/landing-astro/scripts/lint-blog.ts
---

# Blog

## How it works

A post is a folder in `apps/landing-astro/src/content/blog/` with an `index.md` and its images. Posts with
`draft: true` are not built.

A post has two kinds of text. The author's own words sit in
`<div data-voice="human" data-source="<section>">` blocks, which match a section of the post's `human.md`
and render with a "Written by Cristian" marker. The rest is drafted with an AI and reviewed by the author.

`bun run lint-blog` checks both: a human block may differ from `human.md` only by spelling and grammar, and
the rest must avoid placeholders and common AI phrasing. It is a manual check and does not run in CI.

## Decisions

- **Readers can see who wrote what.** _Rejected:_ one disclosure line, which does not say which sentences
  the author stands behind. _Reopen when:_ a structured disclosure format becomes common.
- **Plain HTML blocks as the marker.** _Rejected:_ MDX components or a remark plugin, which add a dependency
  for the same result. _Reopen when:_ posts need other custom blocks.
- **Unpublished drafts stay out of this repository.** Anything committed here is readable at once.
  _Rejected:_ drafts behind `draft: true`. _Reopen when:_ drafts are meant to be reviewed in public.

## Gotchas

- Posts published before this model have no `human.md`, so `lint-blog` reports them as failing.
