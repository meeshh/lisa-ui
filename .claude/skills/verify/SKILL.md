---
name: verify
description: Run lisa-ui's checks (Biome, types, build, stories in a browser with axe, package shape) side by side and report the results. Use before saying a change is done, before a commit or push, or when asked to check.
---

# Verify

```sh
bash .claude/skills/verify/run.sh
```

It prints a line per check and the end of the log of each that failed. What didn't change comes from Nx's cache.

- Formatting is fixed with `pnpm check:fix`.
- The stories need a browser once: `pnpm --filter @lisa-ui/storybook exec playwright install --only-shell chromium`.
- Report a failure with its output. Never weaken a check to get it through.

A change people see is also looked at in Storybook, in light and dark.
