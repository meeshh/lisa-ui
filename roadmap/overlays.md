---
title: Dialog, confirm, menu, popover and tooltip
status: done
priority: high
area: ui
origin: idea
summary: What opens over the page.
tags: [overlays]
created: 2026-12-25
updated: 2026-12-25
---

# Dialog, confirm, menu, popover and tooltip

## Why
Every app needs them, and focus is easy to get wrong.

## Where it stands
Built in 2026-12: `packages/ui/src/{dialog,confirm-dialog,menu,popover,tooltip}.tsx`.

## Plan
- [x] `dialog.tsx`, `confirm-dialog.tsx`, `menu.tsx`, `popover.tsx`, `tooltip.tsx` on Base UI.
- [x] The words of Cancel and Close are props.
- [x] Use the tooltip in `IconButton` in place of `title`.

## Done when
Each works with the keyboard, gives the focus back, and looks like the others.
