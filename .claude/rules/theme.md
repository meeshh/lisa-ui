---
paths:
  - "packages/theme/**"
  - "packages/*/styles.css"
---

# Theme

CSS only, for the app's own Tailwind: imported after `tailwindcss`, in CSS and not from JavaScript.

| Where | What |
| --- | --- |
| `base/` | What no theme changes, a file for each part: `colors` (the names, and what each is for), `charts` (what lines and bars are drawn in), `spacing`, `type`, `corners`, `shadows`, `motion`, `elements`, `media` (the `dark:` variant, widths, fingers, less motion), `utilities` |
| `palettes/` | Scales of greys, `--slate-100`, without a meaning |
| `brands/` | Primary, secondary and tertiary in a bright colour, for the greys of any theme: `data-brand="blue"` |
| `themes/` | One palette turned into tokens, `--canvas: var(--slate-100)` |
| `theme.css` | The base with `teal`, the default |

- Components use the tokens (`bg-surface`, `text-soft`), never a palette, a colour of Tailwind's or a hex value. They never ask which theme it is.
- One line for one job, in every package: `border-line` around what holds something (panels, dialogs, menus, tooltips) and between rows; `border-field` around what can be pressed or filled in, `hover:border-soft` when it is pointed at, `border-primary` when it is chosen or has the keyboard. No line is mixed in a component. Corners are `rounded-sm` to `rounded-xl` or `rounded-full`, and what lies behind something in front is `bg-backdrop`.
- Something new goes into the file of its part in `base/`. Another part is another file, imported in `base.css`.
- `accent-*` are categories without a meaning here. The app says that green is a product.
- A new shadow name is added to `base/shadows.css` and to `cn.tsx`, or `cn` can't tell that two of them exclude each other.
- A package with components has a `styles.css` with `@source "./dist"`. That is how the app's Tailwind finds its classes; without it they have no styles.

## A new theme

1. A palette, if none of them fits: `palettes/<name>.css`, from 50 to 950.
2. `themes/<name>.css`, copied from `slate.css`: chosen with `data-theme="<name>"` on `<html>`, always with light and dark. Set **every** token in both, or a colour of another theme shows through.
3. It is in Storybook's Theme menu by itself. As text a colour needs a contrast of 4.5 on `canvas`, `surface`, `raised` and its own tint, an accent 3. `field` needs 3 on `surface` and `canvas` (light `graphite` has 2.6 on `surface`, by the owner's decision); `line` stays faint.
4. Name it in the table of `packages/theme/README.md`.

A bright colour such as yellow is too light to be text on white: in light, keep its hue and make it as dark as it has to be. In dark it can mostly stay as it is. `primary-fill` with `on-primary` is for buttons and other full colours with text on them, and may be brighter than `primary`; what shows only by its colour, such as a switch, stays `primary`. `palettes/bright.css` has the bright colours by name.

A theme is colours only: spacing, type and corners are the base's. An app can set those variables as well, after the import.
