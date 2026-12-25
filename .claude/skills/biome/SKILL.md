---
name: biome
description: Linting, formatting and import sorting with Biome 2 (one tool instead of ESLint + Prettier) - the config in biome.json, the scripts, editor setup, suppressions, and what to do when a rule fires. Use when linting, formatting, changing biome.json, or fixing a lint error.
---

# Biome

Biome is the only linter and formatter here. Don't add ESLint or Prettier.

## Commands

- `check` script: `biome check .` (format + lint + import order). In CI: `biome ci .` (read-only, annotates PRs).
- `check:fix`: `biome check --write .` (safe fixes). `--unsafe` only when you've read what it changes.
- Staged files are fixed on commit by lefthook (`biome check --write --staged`).

## Config (`biome.json`)

- `recommended` rules on, plus the stricter ones this project chose (no `any`, no non-null assertions, no unused imports/variables, cognitive complexity ≤ 15: see `code-health`).
- Formatter: 2 spaces, double quotes, trailing commas, line width 100. Don't argue with the formatter; don't hand-format.
- `vcs.useIgnoreFile` makes Biome skip what git ignores; generated files (`routeTree.gen.ts`, `*.gen.ts`) are excluded explicitly.
- Tailwind directives (`@theme`, `@apply`, `@utility`) are parsed (`css.parser.tailwindDirectives`).
- Framework domains (`react`, `next`) switch on their rules where the template uses them.

## When a rule fires

1. Fix the code: the rule is usually right (unused code, hidden bugs, accessibility).
2. If it really is a false positive, suppress the one line with a reason:
   `// biome-ignore lint/<group>/<rule>: <why this is fine>`
3. Never disable a rule repo-wide to make one error go away; raise it in review if a rule doesn't fit the project.

## Editor

- Install the Biome extension, set it as the default formatter, and enable format + organize imports on save (`.vscode/settings.json` if the team uses VS Code).
