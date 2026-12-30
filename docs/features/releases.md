---
title: Releases
description: How a merged change reaches cs19.dev
paths:
  - .github/workflows/release-please.yml
  - .github/workflows/release-landing.yml
  - release-please-config.json
---

# Releases

## How it works

release-please keeps one release PR open from Conventional Commits. Merging it creates a `vX.Y.Z` tag,
and that tag deploys `apps/landing-astro` to Cloudflare Workers. Merging any other PR deploys nothing.
To roll back, re-run the deploy run of an older tag.

Both workflows run only when the repository variable `RELEASES_ENABLED` is `true`. They need three
secrets in the `production` environment: `RELEASE_PLEASE_TOKEN`, `CLOUDFLARE_API_TOKEN` and
`CLOUDFLARE_ACCOUNT_ID`.

## Decisions

- **One version line for the whole repository.** Only the site deploys, and it depends on
  `packages/web-ui`. _Rejected:_ a version per package, since none is published. _Reopen when:_ a second
  app deploys or a package is published.
- **Production is a tag.** The deployed version is recorded and can be rolled back. _Rejected:_ deploying
  every push to `main`. _Reopen when:_ the release PR becomes a step nobody reads.
- **Releases are off by default.** This repository replaces a private one that deploys the same Worker,
  so only one of them may deploy at a time. _Rejected:_ leaving both on. _Reopen when:_ the old
  repository is archived; the variable check can then go.

## Gotchas

- Tags created with the default `GITHUB_TOKEN` do not start other workflows, hence the separate token.
- Do not add required reviewers to `production`: release-please uses it too and would wait on every push.
