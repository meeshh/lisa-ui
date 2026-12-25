---
name: conventional-commits
description: Conventional Commits 1.0 for every commit message and PR title - types, scopes, breaking changes, and how commitlint and the PR-title check enforce it. Use whenever writing a commit message or naming a pull request.
---

# Conventional Commits

Format: `<type>(<optional scope>)!: <description>`, then an optional body and footers.

- **Types**: `feat` (a user-visible feature, minor bump), `fix` (a bug fix, patch bump), `docs`, `style` (formatting only), `refactor` (no behaviour change), `perf`, `test`, `build` (build system, dependencies), `ci`, `chore`, `revert`.
- **Description**: imperative, lowercase, no trailing period, at most ~72 characters: `feat(auth): add password reset`.
- **Scope**: the area touched (`api`, `ui`, `deps`), optional; keep a small, consistent set.
- **Breaking change**: `!` after the type/scope and a `BREAKING CHANGE: <what and how to migrate>` footer. Major bump.
- **Body**: why the change was needed and anything surprising; wrap at 100 characters.
- **Footers**: `Closes #12`, `Refs #34`, `Co-authored-by: Name <email>`.

## Enforcement here

- `commitlint` with `@commitlint/config-conventional` runs on `commit-msg` through lefthook (`commitlint.config.mjs`, `lefthook.yml`).
- Pull requests are squash-merged, so the **PR title** becomes the commit on the target: `.github/workflows/pr-title.yml` checks it.
- Don't bypass hooks with `--no-verify` to get around a failing rule; fix the message.

## Picking the type

- Changed what users see or can do → `feat`. Fixed wrong behaviour → `fix`.
- Same behaviour, better code → `refactor`. Faster → `perf`.
- Only dependencies or tooling → `build` / `chore`; only workflows → `ci`.
- Several unrelated types in one commit means it should be split.
