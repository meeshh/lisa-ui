---
paths:
  - "**/*.stories.tsx"
  - "packages/storybook/**"
---

# Stories

- `button.stories.tsx` stands beside `button.tsx`; `packages/storybook` finds it by itself and has no stories of its own.
- Titles: `Actions`, `Forms`, `Display`, `Overlays`, `Layout`, then the component. A package of its own has its own group.
- Every component has its own file and its own entry; several together go in one that says so, such as `Layout/Page`, with `controls: { disable: true }`.
- First `Playground` with controls, then one for each thing somebody would look for. States that matter (disabled, wrong, busy, empty, open, long text) each have one.
- What a component does is checked in `play`, by role and name like a person finds it: keys, callbacks, what a screen reader hears.
- `a11y: { test: "error" }` stays. Never switch a rule off to get a story through.
- Examples are made up. No names, prices or data of a customer.

## Controls

- **None is ever unset:** a prop has a preset in `args`, or its control is disabled. `.storybook/props.ts` disables them all and `.storybook/controls.ts` gives those with a preset theirs back. So preset everything worth trying, the false ones too (`busy: false`, `helperText: ""`).
- `render: (args) => …` keeps them working. `render: () => …` is a fixed example, where they are all disabled.
- `value` with `onValueChange` and `open` with `onOpenChange` stay in step by themselves (`.storybook/live.tsx`): no `useState` in a story for that. Other pairs are named: `parameters: { live: { value: "onSearch" } }`.

## The top bar

- **Light and dark** are Storybook's own button, Preview background, which sets `dark` on the page.
- **Theme** has the named themes: every `packages/theme/themes/<name>.css` is in it by itself, and the tests run the stories tagged `themes` in it. See `theme.md`.
