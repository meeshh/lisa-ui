---
title: Drawer
status: done
priority: high
area: ui
origin: idea
summary: A panel from the edge of a part of the page, beside which the rest stays in use.
tags: [overlays]
created: 2026-12-25
updated: 2026-12-25
---

# Drawer

## Why
Forms open in it. It is the hardest one, so it shows early whether Base UI fits.

## Where it stands
Built in 2026-12 on Base UI's Dialog instead of its Drawer: that one adds swiping, which isn't wanted, and leaves the page only when the app keeps it mounted. All behaviours are checks in `drawer.stories.tsx`.

## Plan
- [x] Try Base UI's Drawer with `modal={false}` and a `container`.
- [x] `DrawerArea` gives the container and makes what is under it `inert`, without `#main`.
- [x] Body, actions and header as parts.

## Done when
A `play` checks that the rest stays in use, that the first Escape leaves a field and the second closes it, that several can be open, and that it slides out after React took it away.
