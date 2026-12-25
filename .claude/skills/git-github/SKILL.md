---
name: git-github
description: Day-to-day git and GitHub in this project - small focused commits, rebasing a branch on its base, pull requests with the gh CLI, reviews, merging and cleaning up branches. Use when committing, branching, opening or updating a PR, or resolving conflicts.
---

# Git and GitHub

## Commits

- One logical change per commit; the message follows the `conventional-commits` skill.
- Stage deliberately (`git add -p` or named paths), never `git add .` blind: check `git status` and `git diff --staged` first.
- Never commit secrets, `.env*` (except `.env.example`), build output, or editor folders; `.gitignore` covers them, keep it that way.
- Don't rewrite history that's been pushed to a shared branch (`main`, `develop`). Rewriting your own feature branch before review is fine (`git rebase -i`, `git commit --fixup`, `git rebase --autosquash`).

## Branches

- Follow the `branching` skill for names and targets.
- Keep a branch current by rebasing on its base (`git fetch && git rebase origin/main`), not by merging the base into it.
- Delete branches once merged (the repo deletes the remote one automatically on merge).

## Pull requests (gh)

- `gh pr create --fill --base <target>`: the PR title must be a Conventional Commit, since squash merges use it as the commit message (a workflow checks it).
- The description says *why*, what changed and how it was tested; link issues with `Closes #n`.
- Keep PRs small (under ~400 changed lines is easy to review); split refactors from behaviour changes.
- CI must be green before merging; fix the cause, don't skip checks.
- `gh pr checks`, `gh pr view --web`, `gh pr merge --squash --delete-branch` (trunk) or `--merge` for release PRs (develop + main).

## Conflicts

- Rebase, resolve file by file, run the checks, `git rebase --continue`. When unsure whose change wins, keep both behaviours and ask.

## Useful

- `git switch -c feat/x`, `git restore`, `git stash -u`, `git log --oneline --graph`, `git bisect` for regressions.
- `gh repo view --web`, `gh issue list`, `gh run watch` for CI.
