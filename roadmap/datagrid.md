---
title: Datagrid package
status: done
priority: medium
area: datagrid
origin: idea
summary: Tables with sorting, selection, actions for several rows, and pages.
tags: [datagrid]
created: 2026-12-25
updated: 2026-12-25
---

# Datagrid package

## Why
Most pages of an app that keeps records are a list.

## Where it stands
Built in 2026-12: `packages/datagrid`.

## Plan
- [x] `packages/datagrid` with the `add-package` skill.
- [x] Parts that take plain values: Table, HeaderCell with `sort` and `onSort`, Row, Cell, SelectCell, Pagination, Toolbar, BulkBar.
- [x] No TanStack: a story shows how an app connects it (as a dev dependency of the story only).
- [x] `BulkBar` gets its container and its words, and reports; the app runs the actions.
- [x] The keys that work in a list, in its footer (`KeyHints`), with the `keyboard` card.

## Done when
An app's table is a thin layer over it that connects TanStack Table.
