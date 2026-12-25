---
name: github-actions
description: Writing and maintaining the project's GitHub Actions workflows securely and fast - CI checks on PRs, least-privilege permissions, pinned actions, caching, concurrency, environments and secrets, Dependabot. Use when adding or changing anything in .github/workflows or when CI fails.
---

# GitHub Actions

## The workflows here

- `ci.yml`: on pull requests and pushes to the long-lived branches: install with the lockfile, `biome ci`, typecheck, tests (if any), build.
- `pr-title.yml`: the PR title is a Conventional Commit.
- `release.yml`: publishes every package when a GitHub release is published (see `release`).
- `.github/dependabot.yml`: weekly grouped updates for npm and for the actions themselves.

## Rules

- **Least privilege**: top-level `permissions: contents: read`; grant more per job only where needed (`pages: write`, `id-token: write`).
- **Pin actions** to a major version from a trusted publisher (`actions/*`, the tool's own org). For third-party actions in sensitive jobs, pin the full commit SHA (with the version in a comment); Dependabot keeps both current.
- **Never** use `pull_request_target` with a checkout of the PR's code, and never interpolate `${{ github.event.* }}` text (titles, branch names) straight into `run:`; pass it through `env:` and quote it.
- **Secrets** only through `secrets.*` and environments; never echo them; prefer OIDC (`id-token: write`) over long-lived tokens where the target supports it (npm, cloud providers).
- **Concurrency**: `concurrency: { group: ${{ github.workflow }}-${{ github.ref }}, cancel-in-progress: true }` on PR workflows; deploys use a group without cancel so a deploy isn't cut off.
- **Fast**: cache through `setup-node`'s `cache:` (or the package manager's action), install with the frozen lockfile, run independent checks as separate steps so the failure is obvious; add `timeout-minutes`.
- **Same commands as local**: CI calls the package scripts (`check`, `typecheck`, `build`), never a different command line, so "works on my machine" means it works in CI.
- Node version from `.nvmrc` / `engines` or `lts/*`; one place to change it.

## When CI fails

1. Read the failing step's log (`gh run view --log-failed`).
2. Reproduce locally with the same script.
3. Fix the cause; never retry blindly, mark a step `continue-on-error`, or delete a check to go green.
