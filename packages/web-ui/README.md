# @cs19/web-ui

Shared UI component library for cs19.dev.

## Installation

This package is part of the monorepo workspace. Install dependencies:

```bash
bun install
```

## Development

Build the library:

```bash
bun run build
```

Watch mode for development:

```bash
bun run build:watch
```

The build process uses Vite to:

- Bundle and optimize components
- Generate TypeScript declarations
- Inject CSS automatically
- Create source maps

### Adding Components with shadcn/ui

This package uses shadcn/ui for component management. To add new components:

```bash
# From the package directory
cd packages/web-ui
npx shadcn@latest add button

# Or use --cwd flag from root
npx shadcn@latest add button --cwd packages/web-ui
```

Components will be added to `src/components/` and should be exported from `src/index.ts`.

## Usage

### Import Components

```tsx
import { Button, Card, Section, Container } from "@cs19/web-ui";
```

### Import Styles

```tsx
import "@cs19/web-ui/styles.css";
```

## Build Output

- `dist/index.es.js` - Bundled ES module
- `dist/index.d.ts` - TypeScript declarations
- `dist/index.css` - Compiled Tailwind CSS
- Source maps are included for debugging
