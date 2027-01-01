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
  PLAYWRIGHT_BROWSERS_PATH="${PLAYWRIGHT_BROWSERS_PATH:-/ms-playwright}" pnpm test:e2e
fi

printf '\nALL CHECKS PASSED\n'
