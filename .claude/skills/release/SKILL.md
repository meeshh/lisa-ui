---
name: release
description: How a version of all packages gets to npm - the Release workflow, how it picks the version, npm's trusted publishing, and the first version of a package. Use when releasing, when release.yml fails, or for a new package.
---

# Release

All packages share one version. It is in the git tags, `vX.Y.Z`; the `package.json` files say `0.0.0` in the repository and get the real one while publishing.

**Only the owner releases**, and publishing can't be taken back. Never start the workflow without "Only show", and never run `nx release publish` without `--dry-run`.

1. GitHub → Actions → Release → Run workflow, on `main`. "Only show what would be published" is a rehearsal.
2. It runs the checks of CI, and Nx picks the version from the commits since the last tag that touch a package:

   | Commit                              | `0.x`  | from `1.0.0` |
   | ----------------------------------- | ------ | ------------ |
   | `fix`, `perf`                       | patch  | patch        |
   | `feat`                              | patch  | minor        |
   | `!` or a `BREAKING CHANGE:` footer  | minor  | major        |

   With only `docs`, `chore` and the like there is nothing to publish. Going to `1.0.0` is a choice: write it in the version field.
3. It publishes, and then makes the tag and the GitHub release with notes from the pull request titles. The tag comes last, so a run that failed is simply started again.

The title of a pull request becomes the commit, so the title decides the version. See what it would be: `pnpm nx release version --dry-run`.

## A package's first version

npm only lets a workflow publish a package that exists. The owner, signed in with `npm login`, runs `bash scripts/first-release.sh X.Y.Z` once: it publishes what npm doesn't have yet and adds the trusted publisher (this repository, `release.yml`, environment `npm`). With `--rehearse` it publishes nothing. A new package goes in its list, and gets the version the others have.
