---
name: release
description: How a version of all packages gets to npm - Lisa's Ship step, the GitHub release, the workflow and npm's trusted publishing. Use when releasing, when release.yml fails, or for the first version of a package.
---

# Release

All packages share one version: that of the root `package.json`. The packages say `0.0.0` in the repository and get the real one while publishing.

1. Ship in Lisa's pipeline raises the root version in a PR and publishes the GitHub release `vX.Y.Z`. By hand: a PR `chore(release): vX.Y.Z`, then `gh release create vX.Y.Z --generate-notes`.
2. `release.yml` checks that the tag is the root's version, builds, tests, and publishes with Nx. `workspace:^` becomes the version.
3. A breaking change (`!`) raises the major, or the minor while it is `0.x`; `feat` the minor; the rest the patch.

Only the owner releases, and publishing can't be taken back: never run `nx release publish` without `--dry-run`.

## A package's first version

npm only lets a workflow publish a package that exists. Once per package, the owner:

1. publishes the first version from their computer, signed in to npm: `pnpm nx release version X.Y.Z && pnpm build && pnpm nx release publish --projects=<name>`, then `git checkout packages` to go back to `0.0.0`;
2. adds the trusted publisher on npmjs.com, in the settings of the package: this repository, `release.yml`, environment `npm`.
