---
name: branching
description: The project's branching strategy (trunk-based, or develop + main), branch names, merge methods and how releases move between branches. Use when creating a branch, choosing a PR target, merging, or cutting a release.
---

# Branching strategy

The strategy this project uses is named in `CLAUDE.md` (Branching). Both share the rules below.

## Shared rules

- Branch names: `<type>/<short-kebab-description>` with the Conventional Commit types: `feat/search-filters`, `fix/login-redirect`, `chore/deps`. Lisa's pipeline uses `lisa/<card>`.
- Branches are short-lived (hours to a few days). Long work goes behind a feature flag, not on a long branch.
- Nothing is pushed straight to a protected branch; everything goes through a PR with green CI.
- Rebase onto the target before review; resolve conflicts on the branch, never on the target.

## Trunk-based (default)

- `main` is the only long-lived branch and is always releasable and deployable.
- PRs target `main` and are **squash-merged** (the PR title is the commit), branch deleted on merge.
- Deploys happen from `main` (on every merge, or on a release tag for packages).
- Hotfix = a normal `fix/…` PR.

## develop + main

- `develop` is the default branch and integration line; feature PRs target `develop` (squash).
- A release is a PR from `develop` to `main`, merged with a **merge commit** (keeps history shared), then tagged; deploys come from `main`.
- After a release (or a hotfix on `main`), merge `main` back into `develop` so they don't drift.
- Hotfix: `fix/…` from `main`, PR to `main`, then back-merge.

## Releases

- Versions are SemVer derived from Conventional Commits (`feat` minor, `fix` patch, `!` major).
- A GitHub release (and its tag `vX.Y.Z`) marks what shipped; its notes can be generated from the PR titles.
