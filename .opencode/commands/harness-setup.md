---
description: Setup (run only if the harness is missing) — standards, checks, hooks, CI, fail-on-purpose, improve, subagents
---

# Setup: the harness

Do these before the first Build, on a branch called `harness`, in this order, with a commit after each. Install the secrets scanner first. For a small project or a first day, the lite harness (docs/ai-sdlc/templates/lite-harness.md) is enough to start; write what it leaves out under Harness in `docs/STATUS.md`. See docs/ai-sdlc/guides/harness-engineering.md.

## 1. Coding standards

You write `docs/STANDARDS.md` yourself, from docs/ai-sdlc/templates/STANDARDS.md. Then:

Point to docs/STANDARDS.md from AGENTS.md, and add a line to docs/REVIEW.md to check changes against it. Don't change docs/STANDARDS.md.

`git commit -m "Harness: coding standards"`

## 2. The checks

Add pnpm check, which runs all of these and fails if any of them fails:

- prettier and eslint (typescript-eslint recommended), using the recommended rules plus accessibility rules for the frontend
- A maximum cyclomatic complexity of 15 per function
- tsc --noEmit
- gitleaks across the repo, allowing the git-ignored secrets file
- pnpm test (vitest), with unit test coverage of at least 80%

Add pnpm check:fast, which runs the same checks without the end-to-end tests. Add pnpm format to fix the formatting. Fix what the checks find, without weakening any rule. If a rule doesn't suit this project, ask me first. Add pnpm check to AGENTS.md, run it and show me the output.

Change 80% to a lower number, or delete the coverage clause, if reaching it would take too long. This is the longest setup step.

`git commit -m "Harness: check command"`

## 3. Hooks

Add three hooks:

- A git pre-commit hook that formats the staged files, then runs lint, types and the secrets scan. Skip the tests, so that it stays quick.
- A hook for this coding agent that runs pnpm check:fast when you finish a turn and sends any failure back to you to fix. It should block once and then let you stop, so it can't loop forever.
- A hook for this coding agent that blocks any edit to .env.

Test each one and tell me how you tested it. If this coding agent doesn't support one of these hooks, tell me.

`git commit -m "Harness: hooks"`

## 4. CI

Add a CI workflow with one job named check that runs on every push to any branch. It installs the secrets scanner and runs it across the repo first, so a leaked secret fails the run straight away. Then it installs the language tools, and runs pnpm check:fast. Add no secrets. Pin action versions to full version numbers where the action has no major tags.

`git commit -m "Harness: CI"`, push, and watch the run pass.

## 5. Make it fail on purpose

On a throwaway branch, add a line with a fake 32-character key to a source file. Try to commit: the pre-commit hook should stop you. Skip it with `--no-verify`, push, and watch CI fail at the secret scan. Delete the branch locally and remotely. Don't leave the fake key anywhere: the secrets scanner scans every branch.

## 6. The improve step

Create docs/IMPROVE.md from docs/ai-sdlc/templates/IMPROVE.md, and add a line to AGENTS.md to follow it at Deploy, after the review fixes and before the merge.

`git commit -m "Harness: improve"`, then merge `harness` into your main branch.

## 7. Subagents

Create two project subagents for this coding agent, from docs/ai-sdlc/agents/reviewer.md and docs/ai-sdlc/agents/ui-check.md:

- reviewer: reviews the changes on a branch with docs/REVIEW.md and reports its findings by severity. It reads files and runs commands that only read, and never changes anything. It runs on a different model from this session.
- ui-check: checks the running app in the browser. It opens each page, takes a screenshot, checks it against the design-system skill and docs/spec.md, and reports anything off-brand or broken. It saves its screenshots in a git-ignored folder, and doesn't change any code. It runs on a mid-size model.

Leave the commits to me.

Restart the agent so it loads them, then try both on a running app. `git commit -m "Subagents: reviewer and ui-check"`

## 8. Quicker CI (after subagents)

If end-to-end tests dominate CI time, leave them out of CI and run them locally in the full check before each merge. See docs/ai-sdlc/templates/ci.md.
