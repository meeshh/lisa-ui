---
title: Publish the first version
status: planned
priority: high
area: release
origin: idea
summary: The packages on npm, so that apps can install them.
tags: [npm, release]
created: 2026-12-25
updated: 2026-12-25
---

# Publish the first version

## Why
Apps can only use the packages once they are on npm.

## Where it stands
The workspace, theme, utils and the first components are built. `release.yml` publishes on a GitHub release. The `@lisa` scope is registered on npm, and it isn't confirmed that it is ours.

## Plan
- [ ] The owner confirms the scope, or another one is chosen: then rename it in every `package.json`, import, `customConditions`, workflow and Markdown file.
- [x] Make the repository public: provenance needs it.
- [ ] A `README.md` in each package, which npm shows on its page.
- [ ] Publish 0.1.0 of each package by hand and add the trusted publisher (`release` skill).

## Done when
`pnpm add @lisa/ui` works in an empty Vite app, and its Button looks like the one in Storybook.
