# Working in this repository

This is a **public** repository: the site, blog and tools of cs19.dev. Read `README.md` for the layout and
commands, and the matching page in `docs/features/` before changing the design, the blog or releases.

## Keep out of this repository

- The author's surname, phone, LinkedIn and personal email address. The site says "Cristian" and
  "cs19.dev". The only public address is `EMAIL` in `apps/landing-astro/src/lib/constants.ts`; other
  contact details for the CV live in `apps/landing-astro/.env`.
- Unpublished drafts, plans, session notes, and the names of clients or private projects.

Commits, branches and pull requests are public too.

## Rules

- Content lives in `apps/landing-astro/src/data` and `src/content`. Edit it there, not in the markup.
- Pages are static `.astro` files with small scripts; do not add React to a page.
- Use Conventional Commits. release-please owns the version and the tags.
- `bun run verify` is the check that CI runs.
