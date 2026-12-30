# cs19.dev

The source of [cs19.dev](https://cs19.dev): my site, my blog and the scripts behind them.

Pages are static HTML built with [Astro](https://astro.build) and Tailwind CSS v4, served by Cloudflare
Workers.

## Run it

You need [Bun](https://bun.sh) 1.3.4 and Node 22.12 or later. No accounts or keys are required.

```bash
bun install
bun run dev
```

## What is here

| Path                         | What it holds                                                |
| ---------------------------- | ------------------------------------------------------------ |
| `apps/landing-astro`         | The site: pages, blog posts, project pages and work history  |
| `apps/landing-astro/scripts` | Command-line tools for the CV, social images and post checks |
| `packages/web-ui`            | React component library; the site uses its stylesheet        |
| `packages/config`            | Shared TypeScript config                                     |
| `docs/features`              | How the design, blog and releases work, and why              |

## Tools

Run these from `apps/landing-astro`:

| Command                 | What it does                                                                |
| ----------------------- | --------------------------------------------------------------------------- |
| `bun run generate-cv`   | Writes Word CVs to `cv/`. Contact details come from `.env`, if you set them |
| `bun run generate-og`   | Redraws the social preview images                                           |
| `bun run lint-blog`     | Checks posts for placeholders and stock AI phrasing                         |
| `bun run check-content` | Lists unfilled placeholders in the content                                  |

## Checks

`bun run verify` runs the linter, format check, type check and build. CI runs the same command. To run it
before each push:

```bash
git config core.hooksPath .githooks
```

## Contributing

Fixes for bugs, typos and broken links are welcome. For anything larger, open an issue first: this is a
personal site, so I may say no to good ideas.

## License

The code is [MIT](LICENSE). The blog posts, work history, project descriptions, images and logo are not:
please ask before reusing them.
