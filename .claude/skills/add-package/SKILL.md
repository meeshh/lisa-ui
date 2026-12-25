---
name: add-package
description: Add a publishable package to the monorepo, such as datagrid. Use when a component doesn't belong in react by the rules in .claude/rules/packages.md.
---

# Add a package

1. Check `.claude/rules/packages.md`: is it really one of its own?
2. Copy `package.json`, `tsconfig.json`, `tsconfig.build.json`, `styles.css` and `LICENSE` of `packages/react`. Change the name, description and `directory`, and keep only the dependencies it needs. `version` is `0.0.0`.
3. `src/` with one file per part and its stories. Storybook, Nx, `verify` and the release find the package by themselves.
4. Add it to the table in `CLAUDE.md` and in `README.md`.
5. `pnpm install`, then the `verify` skill.
6. **Tell the owner**: npm only trusts the release workflow with a package that exists, so the owner publishes its first version with `scripts/first-release.sh`: add it to the list there (`release` skill). It needs a `README.md` as well.
