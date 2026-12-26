#!/usr/bin/env bash
# Publishes packages that npm doesn't have yet, from the owner's computer, and lets release.yml
# publish them from then on. npm only lets a workflow publish a package that exists.
#
#   bash scripts/first-release.sh 0.1.0 charts             publishes that one, or several
#   bash scripts/first-release.sh 0.1.0 charts --rehearse  shows what would be published
#   bash scripts/first-release.sh 0.1.0 all                every package npm doesn't have
#
# Can be run again when it stopped halfway: what is done is left out.
set -euo pipefail
cd "$(dirname "$0")/.."

version=${1:-}
rehearse=
wanted=()
for word in "${@:2}"; do
  if [ "$word" = --rehearse ]; then rehearse=$word; else wanted+=("$word"); fi
done
repo=meeshh/lisa-ui
# Each after those it needs.
known=(theme utils react datagrid datasheet charts chat)

stop() {
  echo "$1" >&2
  exit 1
}
on_npm() { [ "$(npm view "$1" version 2>/dev/null)" != "" ]; }

[[ $version =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || stop "Which version? Such as 0.1.0"
[ ${#wanted[@]} -gt 0 ] || stop "Which packages? Some of: ${known[*]}, or all"
[ "${wanted[*]}" != all ] || wanted=("${known[@]}")
for package in "${wanted[@]}"; do
  [[ " ${known[*]} " == *" $package "* ]] || stop "I don't know the package $package. There are: ${known[*]}"
done
packages=()
for package in "${known[@]}"; do
  if [[ " ${wanted[*]} " == *" $package "* ]]; then packages+=("$package"); fi
done
[ -z "$(git status --porcelain)" ] || stop "There are changes that aren't committed."
if [ -z "$rehearse" ]; then
  git fetch -q --tags origin main
  [ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ] || stop "Not what is on main: git checkout main && git pull"
  npm whoami >/dev/null 2>&1 || stop "Sign in to npm first: npm login"
fi

# The packages say 0.0.0 in the repository, whatever happens here.
trap 'git checkout -q -- packages' EXIT
pnpm install --frozen-lockfile
missing=()
for package in "${packages[@]}"; do
  if on_npm "@lisa-ui/$package"; then echo "@lisa-ui/$package is on npm already."; else missing+=("$package"); fi
done
tagged() { [ -n "$(git tag --list "@lisa-ui/$1@*")" ]; }
untagged=()
for package in "${packages[@]}"; do tagged "$package" || untagged+=("@lisa-ui/$package"); done
[ ${#untagged[@]} -gt 0 ] || stop "Each of them has a version. The next ones: Release on GitHub."
node scripts/release.mjs first "$version" "${untagged[@]}"
pnpm build
pnpm check:packages

# Not through Nx, so that npm can ask for the second factor.
for package in ${missing[@]+"${missing[@]}"}; do
  (cd "packages/$package" && pnpm publish --access public --no-git-checks ${rehearse:+--dry-run})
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

node scripts/release.mjs tag
echo "Version $version is on npm. The next ones: Ship in Lisa, or GitHub, Actions, Release, Run workflow."
