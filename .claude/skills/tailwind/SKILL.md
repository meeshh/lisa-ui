---
name: tailwind
description: Styling with Tailwind CSS v4 - CSS-first config with @theme design tokens, the Vite/PostCSS plugin, dark mode, variants, when to extract components, and class-order hygiene. Use when styling UI, adding colours, fonts or breakpoints, or touching the main CSS file.
---

# Tailwind CSS v4

## Setup

- v4 is configured **in CSS**, not `tailwind.config.js`: the main stylesheet has `@import "tailwindcss";` and a `@theme { … }` block. Don't add a JS config unless a plugin truly needs it (`@config`).
- Storybook uses `@tailwindcss/vite`. The packages ship class names only; the app's own Tailwind makes the CSS.
- Content detection is automatic (git-ignored files are skipped); use `@source` only for classes in packages outside the project.

## Design tokens

- Define colours, fonts, spacing and radii as theme variables: `@theme { --color-brand: oklch(62% 0.19 260); --font-display: "Inter", sans-serif; }` → `bg-brand`, `font-display`.
- Use **semantic tokens** (`--color-surface`, `--color-fg`, `--color-accent`) and use them everywhere, rather than raw palette classes (`bg-indigo-500`) scattered through components. Then theming and dark mode are one place.
- Dark mode: redefine the tokens under `@media (prefers-color-scheme: dark)` or a `.dark` / `[data-theme=dark]` selector (`@custom-variant dark (&:where(.dark, .dark *));`).
- Colours in `oklch()`; check contrast (4.5:1 for text).

## Writing classes

- Mobile first: unprefixed = all sizes, `md:` and up add. Container queries (`@container`, `@md:`) for components that live in different widths.
- Keep classes in the markup; extract a **component** (React/Astro) when a pattern repeats, not an `@apply` class. `@apply` / `@utility` only for things markup can't reach (third-party HTML, prose).
- Never build class names dynamically (`bg-${color}-500`): Tailwind can't see them. Map to full class strings.
- Merge conditional classes with a small helper (`clsx` + `tailwind-merge` → `cn()`), so overrides win predictably.
- Accessibility: visible `focus-visible:` styles, `motion-safe:`/`motion-reduce:` for animation, `sr-only` for hidden labels.
