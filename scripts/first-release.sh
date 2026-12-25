#!/usr/bin/env bash
# Publishes packages that npm doesn't have yet, from the owner's computer, and lets release.yml
# publish them from then on. npm only lets a workflow publish a package that exists.
#
#   bash scripts/first-release.sh 0.1.0             publishes
#   bash scripts/first-release.sh 0.1.0 --rehearse  shows what would be published
#
# Can be run again when it stopped halfway: what is done is left out.
set -euo pipefail
cd "$(dirname "$0")/.."

version=${1:-}
rehearse=${2:-}
repo=meeshh/lisa-ui
# Each after those it needs.
packages=(theme utils react datagrid datasheet)

stop() {
  echo "$1" >&2
  exit 1
}
on_npm() { [ "$(npm view "$1" version 2>/dev/null)" != "" ]; }

[[ $version =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || stop "Which version? Such as 0.1.0"
[[ $rehearse == "" || $rehearse == --rehearse ]] || stop "I don't know $rehearse"
[ -z "$(git status --porcelain)" ] || stop "There are changes that aren't committed."
if [ -z "$rehearse" ]; then
  git fetch -q origin main
  [ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ] || stop "Not what is on main: git checkout main && git pull"
  npm whoami >/dev/null 2>&1 || stop "Sign in to npm first: npm login"
fi

# The packages say 0.0.0 in the repository, whatever happens here.
trap 'git checkout -q -- packages' EXIT
pnpm install --frozen-lockfile
# The version is given, so it needs no tag to count from.
pnpm nx release version "$version" --first-release
pnpm build
pnpm check:packages

for package in "${packages[@]}"; do
  name=@lisa-ui/$package
  if on_npm "$name"; then
    echo "$name is on npm already."
  else
    # Not through Nx, so that npm can ask for the second factor.
    (cd "packages/$package" && pnpm publish --access public --no-git-checks ${rehearse:+--dry-run})
  fi
done
[ -z "$rehearse" ] || { echo "Only a rehearsal: nothing was published."; exit 0; }

for package in "${packages[@]}"; do
  name=@lisa-ui/$package
  trusted=$(npm trust list "$name" 2>/dev/null || true)
  if [[ $trusted == *release.yml* ]]; then
    echo "$name trusts the workflow already."
  else
    npm trust github "$name" --repo "$repo" --file release.yml --env npm --allow-publish --yes
  fi
done

gh release view "v$version" >/dev/null 2>&1 ||
  gh release create "v$version" --target "$(git rev-parse HEAD)" --title "v$version" --generate-notes
echo "Version $version is on npm. The next ones: GitHub, Actions, Release, Run workflow."
