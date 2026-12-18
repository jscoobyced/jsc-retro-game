#!/bin/sh
# usage: scripts/check.sh [--fast]
set -eu
cd "$(dirname "$0")/.."
step() { printf '\n== %s\n' "$1"; }

step "secrets scan"
command -v bin/gitleaks >/dev/null || { echo "install gitleaks: https://github.com/gitleaks/gitleaks"; exit 1; }
bin/gitleaks detect --no-banner

step "format"
pnpm format:check

step "lint"
pnpm lint

step "types"
pnpm typecheck

step "unit tests"
pnpm test

if [ "${1:-}" != "--fast" ]; then
  step "end-to-end tests"
  echo "none yet (added with the first e2e change)"
fi

printf '\nALL CHECKS PASSED\n'
