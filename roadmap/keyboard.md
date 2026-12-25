---
title: Shortcuts and moving through lists
status: done
priority: medium
area: utils
origin: idea
summary: One listener for all keys, and arrows through lists.
tags: [keyboard]
created: 2026-12-25
updated: 2026-12-25
---

# Shortcuts and moving through lists

## Why
Whoever works in an app all day is faster without a mouse.

## Where it stands
Built in 2026-12: `packages/ui/src/{shortcuts,command-palette}.tsx` and `packages/datagrid/src/keys.tsx`. The hooks live in `ui`: they draw with its `Kbd` and `Dialog`. Steps between tabs with `[` and `]`, and between the parts of a page with F6, are left to the app or to the `AppShell` of the `layout` card.

## Plan
- [x] Decide where hooks live: `ui`, or a package of their own.
- [x] A container in place of `#main`, and words as props.
- [x] The command palette with them.

## Done when
Two of them on one page don't get in each other's way.
