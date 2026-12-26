---
name: release
description: How a package's new version gets to npm - Ship in Lisa and the Release workflow, which packages go out and with which version, npm's trusted publishing, and the first version of a package. Use when releasing, when release.yml fails, or for a new package.
---

# Release

Each package has its own version. It is in the git tags, `@lisa-ui/react@0.1.0`; every `package.json` in the repository says `0.0.0`, and `scripts/release.mjs` writes the real ones while publishing.

**Only the owner releases**, and publishing can't be taken back. Never start the workflow without "Only show", and never run `nx release publish` without `--dry-run`.

1. The owner presses **Ship** in Lisa, which merges the cards in Done and runs the Release workflow. Or GitHub → Actions → Release → Run workflow, on `main`, which also has the major version and "Only show what would be published". Ship fails at "Land cards one by one: Nothing in Done to land" when Done is empty (the cards were merged already or never moved there). That is Lisa's check, not a bug here: run the Release workflow from GitHub instead.
2. **Which packages:** those whose published files changed since their last version. Stories, READMEs and `tsconfig` don't count.
3. **Which version**, by Nx from the commits that touch the package:

   | Commit                             | `0.x` | from `1.0.0`           |
   | ---------------------------------- | ----- | ---------------------- |
   | `fix`, `perf`                      | patch | patch                  |
   | `feat`                             | patch | minor                  |
   | `!` or a `BREAKING CHANGE:` footer | minor | major, of all packages |

   With only `docs`, `chore` and the like nothing goes out. At `0.x` those that need a package with a breaking change go along, as their `^` wouldn't take it.
4. **A major version** is one for all packages, changed or not, and they get the same: by itself with a breaking change from `1.0.0` on, or with the box "A major version of all packages", which is also the way to `1.0.0`.
5. CI's checks run unless they passed for this commit already. Only what goes out is built and published. The tags and the releases on GitHub come last, so a run that failed is simply started again.

The title of a pull request becomes the commit, so it decides the version. See what would go out: `node scripts/release.mjs plan`, then `git checkout packages`.

## A package's first version

npm only lets a workflow publish a package that exists. The owner, signed in with `npm login`, runs `bash scripts/first-release.sh X.Y.Z <package>` once: it publishes those named, such as `charts`, and adds the trusted publisher (this repository, `release.yml`, environment `npm`). With `--rehearse` it publishes nothing. A new package goes in its list.
