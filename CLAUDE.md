# lisa-ui

Accessible React components, a Tailwind theme and small utilities, published to npm under `@lisa-ui`. A change to how they look or feel is the owner's decision, never a side effect.

The library knows no app that uses it: none is named in files, commits or pull requests.

## Packages

| Folder               | Package              | Holds                                                                                  |
| -------------------- | -------------------- | -------------------------------------------------------------------------------------- |
| `packages/theme`     | `@lisa-ui/theme`     | CSS only: a base, palettes, and themes in light and dark                               |
| `packages/utils`     | `@lisa-ui/utils`     | Pure functions, without React                                                          |
| `packages/react`     | `@lisa-ui/react`     | Components on Base UI and cva                                                          |
| `packages/datagrid`  | `@lisa-ui/datagrid`  | Parts for lists of records: table, sorting, selection, pages, actions for several rows |
| `packages/datasheet` | `@lisa-ui/datasheet` | A table to work in: rows in rows, pinned and resizable columns, totals, typing, undo   |
| `packages/charts`    | `@lisa-ui/charts`    | Bar, line, area and donut charts and sparklines, drawn as SVG without a library        |
| `packages/chat`      | `@lisa-ui/chat`      | The parts of a conversation with an assistant: messages, steps, actions, composer      |
| `packages/storybook` | `@lisa-ui/storybook` | Private, never published: every package's stories together                             |

What is planned is in the [issues](https://github.com/meeshh/lisa-ui/issues). How a package is chosen: `.claude/rules/packages.md`.

## Commands

pnpm workspaces, run by Nx, which caches what didn't change.

- `pnpm dev`: Storybook on http://localhost:6006, from the sources. `lisa.json` starts the same script, always on that port
- `pnpm check` / `pnpm check:fix`: Biome
- `pnpm typecheck`, `pnpm build`, `pnpm test`, `pnpm check:packages`
- One package: `pnpm nx run @lisa-ui/react:build`

`bash .claude/skills/verify/run.sh` runs all checks side by side. Use it before calling work done.

## Rules

What always holds is here; each area has a file in `.claude/rules/`.

- **Data stays in the app.** No package fetches, routes, stores, checks permissions or knows a business word. It takes values and calls back. Focus, keys and ARIA belong to the package, or every app builds them again.
- **No TanStack in any package**, and no router: `render` takes an app's link.
- **No words of our own** beyond a default that a prop replaces.
- **Direction-neutral**: `ms-`, `pe-`, `start-`, `border-e`, never left and right.
- One file per component and one entry per file: `@lisa-ui/react/button`. No index that exports everything.
- Every component has stories, and every story is a test that axe checks in light and dark. There are no other tests.
- Each package has its own version, which is in the git tags. Every `package.json` stays at `0.0.0`.

## Branching

Trunk-based: PRs to `main`, squash-merged, titled as Conventional Commits.

## Skills

Recipes in `.claude/skills/`: `add-component`, `add-package`, `release`, `verify`, `roadmap`. General ones: `claude`, `git-github`, `conventional-commits`, `branching`, `biome`, `code-health`, `github-actions`, `tailwind`. Follow the recipe when there is one, and correct these files when a change makes one wrong.
