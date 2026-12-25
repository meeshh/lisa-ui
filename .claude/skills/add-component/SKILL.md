---
name: add-component
description: Add a new component to one of the packages, with its stories and accessibility. Use when something is wanted that none of them has yet.
---

# Add a component

1. **Look first** whether a variant of one that is there does it, and which package it belongs to (`.claude/rules/packages.md`).
2. **Pattern**: find it in the ARIA Authoring Practices, and in Base UI. Read Base UI's page for it, not from memory.
3. **Write** `packages/<package>/src/<name>.tsx`, one component or a family that is always used together. Rules: `components.md`, `accessibility.md`.
4. **Stories** beside it, with a `play` for the keys and callbacks (`stories.md`).
5. **Coming from an app**: only the look, focus, keys and ARIA come along. Fetching, routing, permissions, money and words stay there and become props, and a fixed address in the page becomes a container that is passed in. Nothing here names the app.
6. **Look** at it in Storybook: light and dark, narrow, with a finger, from right to left (`dir="rtl"`), with only the keyboard.
7. Run the `verify` skill. No export has to be added: each file is one already.
