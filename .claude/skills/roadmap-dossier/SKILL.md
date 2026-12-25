---
name: roadmap-dossier
description: Write or update a dossier in roadmap/, the plan of one card on lisa-ui's board in Lisa. Use when something is wanted later, is put off, or a planned part got done.
---

# Roadmap dossier

One Markdown file per card, `roadmap/<slug>.md`. Look first whether one covers it, and read the code it is about, so that it names real files.

```md
---
title: Short name of the thing to build
status: idea
priority: medium
area: ui
origin: idea
summary: One sentence on what people get.
tags: [forms]
created: YYYY-MM-DD
updated: YYYY-MM-DD
---

# The title again

## Why
## Where it stands
## Plan
- [ ] Steps, each naming files.

## Done when
```

- `status` is `idea` or `planned`; once a card is on the board, the board owns it. `priority` is high, medium or low. `area` is theme, utils, ui, datagrid, treegrid, chat, storybook or release.
- One card is one PR somebody can review: a family of components, not all of them.
- Changing one: keep `created`, set `updated`, tick what is done.
