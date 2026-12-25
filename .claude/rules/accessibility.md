---
paths:
  - "packages/*/src/**/*.tsx"
---

# Accessibility

WCAG 2.2 AA, and it comes before the look when they can't both be had: then ask the owner.

- Everything works with the keyboard alone, with the keys of the ARIA pattern. What can be dragged can also be moved without dragging.
- Every control has a name. An icon alone needs a `label`; beside words it is `aria-hidden`.
- Never by colour alone: always with a word or an icon.
- Focus is always in sight, goes into what opens and comes back when it closes.
- Real elements first: `button`, `a`, `fieldset`, `table`. `role` only where there is none. A tooltip is never the only place for something.
- Fingers get 40 pixels or more (`pointer-coarse:`), and motion stops with `prefers-reduced-motion` (the theme does).
- axe finds perhaps half of all mistakes. Try a new component with the keyboard and with VoiceOver as well.
