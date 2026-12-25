#!/usr/bin/env bash
# All checks. Those that don't need the build run beside it.
set -uo pipefail
cd "$(dirname "$0")/../../.."
logs=$(mktemp -d)
failed="$logs/failed"

check() {
  local name=$1
  shift
  if "$@" >"$logs/$name.log" 2>&1; then
    echo "ok      $name"
  else
    echo "FAILED  $name"
    echo "$name" >>"$failed"
    return 1
  fi
}

check lint pnpm check &
check types pnpm typecheck &
check stories pnpm test &
{ check build pnpm build && check packages pnpm check:packages; } &
wait

[[ -e "$failed" ]] || exit 0
while read -r name; do
  printf '\n=== %s\n' "$name"
  tail -n 60 "$logs/$name.log"
done <"$failed"
printf '\nLogs: %s\n' "$logs"
exit 1
