---
paths:
  - "packages/*/package.json"
  - "nx.json"
  - "tsconfig.base.json"
---

# Packages

- A package of its own when it brings a heavy dependency, or most apps don't need it. Everything else goes in `react`, and pure functions in `utils`.
- Dependencies go one way: `theme` and `utils` know nobody, `react` knows `utils`, and `datagrid`, `datasheet`, `charts` and `chat` know `react`. Never back, never in a circle.
- React, Base UI, Tailwind, `lucide-react` and `@lisa-ui/theme` are peers, so that an app has one of each.
- `tsc` builds each file to one file: that keeps `"use client"` where it is and lets an app take only what it uses. No bundler.
- `exports` has `@lisa-ui/source` first. Only this repository asks for it (`customConditions`), so that Storybook and types read the sources. `publishConfig.exports` is what goes out, without it: change both together.
- A file under `internal/` can't be imported from outside. Anything else is public: renaming or removing it is a breaking change.
- `sideEffects` is false, or only the CSS.
- `publint` (`pnpm check:packages`) looks at what would be published.
