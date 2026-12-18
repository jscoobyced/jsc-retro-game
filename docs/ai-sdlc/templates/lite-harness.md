<!--
TEMPLATE: an example lite harness
For a small project, or the first day of a bigger one, before the full setup in prompts/harness-setup.md. It is a working example in shell, with the pieces named by behavior so you can port it. Replace {{...}}. When you outgrow it, run harness-setup and delete this.
-->

# Lite harness

Four small pieces. Together they give the lifecycle what it needs: one command that says whether the change is good, a hook that runs a quick version before each commit, a CI job that runs the same, and a secrets scan. It is enough to start Build.

What it leaves out, on purpose: complexity limits, a coverage floor, the end-to-end tests, the agent hooks, and the reviewer and ui-check subagents. Write what is missing under "Harness" in `docs/STATUS.md`, so nobody thinks it is covered.

## 1. One script for every check

`scripts/check.sh`. Put your tools in place of the examples. It must **fail loudly**: a broken config prints an error and exits non-zero, never nothing.

```sh
#!/bin/sh
# usage: scripts/check.sh [--fast]
set -eu
cd "$(dirname "$0")/.."
step() { printf '\n== %s\n' "$1"; }

step "secrets scan"
command -v gitleaks >/dev/null || { echo "install gitleaks: https://github.com/gitleaks/gitleaks"; exit 1; }
gitleaks detect --no-banner

step "format and lint"
{{FORMAT_CHECK_AND_LINT}}        # e.g. npm run lint, ruff check ., golangci-lint run

step "types"
{{TYPE_CHECK}}                   # e.g. tsc --noEmit, mypy ., go vet ./... (drop if none)

step "tests"
{{UNIT_TESTS}}                   # e.g. npm test, pytest -q, go test ./...

if [ "${1:-}" != "--fast" ]; then
  step "end-to-end tests"
  {{E2E_TESTS}}                  # drop if there are none yet
fi

printf '\nALL CHECKS PASSED\n'
```

Then: `{{CHECK_COMMAND}}` is `scripts/check.sh`, `{{FAST_CHECK_COMMAND}}` is `scripts/check.sh --fast`, and `{{FORMAT_COMMAND}}` is your formatter's fix mode. Give them the same names in `package.json`, a `Makefile` or `justfile`, so they work the same everywhere.

## 2. A pre-commit hook

`.githooks/pre-commit`, turned on for every clone by the install command (`git config core.hooksPath .githooks`):

```sh
#!/bin/sh
set -eu
{{FORMAT_COMMAND}}                          # fix formatting
git diff --name-only --cached | xargs -r git add   # re-add what it fixed (GNU xargs; on macOS drop -r)
command -v gitleaks >/dev/null || { echo "install gitleaks"; exit 1; }
gitleaks protect --staged --no-banner
{{LINT_COMMAND}}
```

No tests in it, so it stays fast.

## 3. CI

One job named `check`, on every push, secrets scan first, then the fast check. GitLab:

```yaml
check:
  image: { { IMAGE_WITH_YOUR_RUNTIME } }
  script:
    - ./scripts/check.sh --fast
```

GitHub Actions:

```yaml
name: check
on: push
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4 # pin to a full version if the action has no major tags
        with: { fetch-depth: 0 }
      - run: ./scripts/check.sh --fast
```

CI installs gitleaks in its image or in an earlier step. Add no secrets.

## 4. Prove it works

On a throwaway branch, add a fake 32-character key, see the pre-commit hook stop it, then delete the branch. Break a test on purpose and see `scripts/check.sh` exit non-zero with a message. Delete the branch.
