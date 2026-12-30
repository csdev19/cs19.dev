---
title: Landing design
description: The look and page structure of cs19.dev, called craft minimalism
lastVerified: 2026-12-29
paths:
  - apps/landing-astro/src/layouts/Layout.astro
  - apps/landing-astro/src/styles/global.css
  - apps/landing-astro/src/components
  - apps/landing-astro/src/features
  - apps/landing-astro/src/pages
---

# Landing design

## What it does

cs19.dev is one narrow column of text on a near-black page. Pink and amber are used as ink: on links,
handwritten notes and the four product cards. The only large graphic is a banner of the logo's prism,
drawn in slowly moving dots.

## How it works

- `Layout.astro` draws the banner, dotted gutters, 620px column, header and footer. Home uses the tall
  banner; every other page uses the short one.
- `global.css` holds the colors, fonts and the classes for repeated pieces.
- Inter is the text, JetBrains Mono dates and metadata, Caveat one handwritten line per page, and
  Literata only the author's own words in a post ([blog](blog.md)).
- Pages are static HTML. Three vanilla scripts add the banner motion, post search and CV download;
  posts with a diagram also load mermaid.
- `/projects/` groups projects by the `group` field, in `order`. The home cards are listed in
  `getHomeProjects` in `src/lib/projects.ts`; their art is in `project-card.astro`.
- Project icons are the products' own, copied to `src/assets/project-icons/<slug>.{svg,png}`. To add or
  replace one, drop in a file named after the project slug, without a transparent margin. A project with
  no file (Winku and Sentir today) gets a line icon from `project-icons.ts`.

## Decisions

- **Dark only.** The palette, banner and card art are built for a dark page, and a second theme doubles
  each of them. _Rejected:_ keeping the theme toggle. _Reopen when:_ readers ask for a light version of
  the posts.
- **No React on the pages.** Nothing here shares state, so each interaction is a short script.
  _Rejected:_ one island per page, which sent React to every visitor for a menu and a theme toggle.
  _Reopen when:_ a page needs state shared between several controls. The site uses only the stylesheet
  of `@cs19/web-ui` today; its React components are kept as a library.
- **Home cards open the product; `/projects/` rows open the detail page.** The home page sends people to
  the thing itself, and the list is where they read about it. _Rejected:_ detail pages from both.
  _Reopen when:_ a home product has no site of its own.
- **Topics are links to tag pages.** They work without JavaScript and can be shared. _Rejected:_ filter
  buttons on `/blog/`, as in the design draft. _Reopen when:_ people need to combine topics.
- **Post covers are social images only.** The article starts with text. _Rejected:_ a cover above each
  article. _Reopen when:_ a cover carries information the text does not.
- **`/about` redirects to the home page**, which already says the same. _Reopen when:_ there is a longer
  story to tell.

## Gotchas

- `--color-ink-faint` is the dimmest color allowed for text. Anything darker fails contrast.
- Mermaid sizes boxes from measured text, so the script waits for Inter. Rendering earlier cuts labels.
- A page that throws while prerendering comes out as an empty file and `astro build` still exits 0.
  `failOnBrokenPage` in `astro.config.mjs` turns that into a failed build.
- The home sentence about StyleX appears once a post with `stylex` in its slug is published.
- `public/og/*.png` still show the previous design.
