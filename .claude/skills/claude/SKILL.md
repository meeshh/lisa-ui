---
name: claude
description: How to work in this repository as Claude Code - read CLAUDE.md and the relevant skill first, make small verified changes, run the project's checks before saying done, keep CLAUDE.md and the skills current. Use at the start of any task in this project and before finishing one.
---

# Working here as Claude

## Before changing anything

- Read `CLAUDE.md` (stack, commands, conventions) and the skill for the area you touch (`.claude/skills/*`). Skills are short on purpose; follow them over habits from other projects.
- Look at neighbouring code and match it: naming, file layout, comment density, error handling.
- For anything non-trivial, write a short plan (what changes, in which files, how you'll verify) before editing.

## While working

- Small steps, each one compiling. Prefer editing existing code over adding parallel versions.
- No new dependency without a reason; prefer the platform and what's already installed.
- Keep functions within the `code-health` limits as you write them, not afterwards.
- Never commit secrets; never weaken a check (lint rule, type, test, CI step) to get green.

## Before saying done

Use the `verify` skill and fix what fails. Report what you ran and the result honestly; if something couldn't be run, say so.

## Commits and PRs

Follow `conventional-commits`, `branching` and `git-github`. One logical change per commit; the PR title is a Conventional Commit.

## Keeping the guidance current

- When you learn something non-obvious about this project (a gotcha, a command, a convention), add one line to `CLAUDE.md` under the right heading.
- When a convention changes, update the matching skill in the same PR.
- Keep `CLAUDE.md` short: link to skills instead of repeating them.
