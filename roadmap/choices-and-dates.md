---
title: Combobox, date field and calendar
status: done
priority: high
area: ui
origin: idea
summary: The fields that open something.
tags: [forms]
created: 2026-12-25
updated: 2026-12-25
---

# Combobox, date field and calendar

## Why
They complete the form controls.

## Where it stands
Built in 2026-12: `combobox.tsx`, `calendar.tsx`, `date-input.tsx`, `search-input.tsx`, `inline-edit.tsx`.

## Plan
- [x] `combobox.tsx` on Base UI: `items`, `query`, `onQueryChange`, `loading` and a footer. Fetching and waiting stay in the app.
- [x] `calendar.tsx` and `date-input.tsx`, with DayPicker as an optional peer. The names of buttons and the first day of the week are props.
- [x] Search field and inline edit.

## Done when
They work with the keyboard and look like the other fields.
