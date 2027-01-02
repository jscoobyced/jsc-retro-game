# app

Plain-TypeScript application for the browser (Vite, no framework). The harness is ready; the product is defined by the first `intent.md` — the spec is an empty index until then.

Base branch: `main`. Changes merge into it, and reviews compare against it.

## Commands

```
pnpm install      # once, and in each new worktree
pnpm dev          # run on this computer (http://localhost:5173)
pnpm check        # everything, before calling work finished
pnpm check:fast   # everything except the e2e (this is what CI runs)
pnpm test         # the unit tests only
pnpm test:e2e     # the Playwright e2e (smoke, battlefield, placement, combat, waves, upgrades) — also in pnpm check; bridge in docs/STATUS.md
pnpm format       # fix the formatting
```

## Read first

`docs/spec.md` first: the short summary of the product, the terms, the quality rules and the index of the area files in `docs/specs/`. Read only the area files the current change touches. The spec describes the whole product as it stands today.

- `docs/STANDARDS.md` — how code is written here (draft until the owner edits it). Follow it in every change
- `docs/TECH_STACK.md` — the stack
- `docs/STATUS.md` — what's done, how to run it, ideas for later
- `docs/REVIEW.md` — what a review checks
- `docs/IMPROVE.md` — the harness-improvement routine; follow it at Deploy, after the review fixes and before the merge

Each change has a folder `docs/changes/<branch name>/` with its `intent.md`, `plan.md` and later its `review.md` and `ui-check.md`. Read only the folder for the current branch. The intent wins over the spec, and the spec wins over the plan.

Update `docs/STATUS.md` when a piece of work finishes. If the work adds or changes behavior, a file or a test, update every spec file it affects in the same change. The spec lines a change updates must describe the code as written, not the plan's sketch — re-read the changed lines against the final code before committing (the mvp and placement Deploys both found doc claims the code didn't keep). The same goes for claims about tests, in the spec and the plan: open the test and find the assertion (and the viewport or state it names) before writing that something is tested. When a change adds or extends a test, grep the test file name across `docs/` and re-read every line that names it against the final test — a "What exists" or spec line whose scope is overstated or understated is a gap (seen at the polish-ui and sound Deploys). A new file goes in `docs/specs/architecture.md`, a new test in `docs/specs/testing.md`, and a new requirement takes the next free id.

The owner of the branch makes the commits. Don't commit unless asked, and don't put commits in a plan.

A "matches the mockup" claim, from the ui-check or its manual substitute, is made part by part: compare alignment, spacing, overflow and direction of travel in the screenshot, not just that the element is there.

## Working on this computer

The working tree holds the owner's uncommitted work. Git can't give it back.

- To prove a test fails, break the code from your own copy of the file and put your copy back after. Never undo through git (`git checkout --`, `git restore`, `git stash`).
- When committing, `git add` only the paths this change touched, never `-A` or `.` — the tree may hold the owner's untracked work from the next change, and a broad add sweeps it into the branch.
- Walkthrough and throwaway scripts go in `/tmp/opencode`, never the working tree — the pre-commit hook lints whatever the tree holds, staged or not (seen at the polish-ui and sound Deploys).
- Move, rename and delete files with `mv` and `rm`, not `git mv` or `git rm`.
- Stop every server and background command you start before you end your turn, and check its ports are free. Stop it by its own process ID, never by a name. A dev server is a process tree (pnpm → sh → vite): killing the top PID can orphan the vite listener, so find the listener in the tree and stop it too. In this container `ss` can report a busy port as free — declare a port free only after a real request to it fails.
- Don't read, edit or print `.env`. The owner writes it.
- Shell is bash on Linux; quote globs that might match nothing.

## Checks and tests

Run `pnpm check` from the project root before calling any work finished, and fix failures until it passes. Fix the code, not the rules: no disable comments, ignores, exclusions or loosened settings. If a rule doesn't suit this project, ask first.

It runs the prettier format check, eslint (typescript-eslint recommended, complexity ≤ 15), `tsc --noEmit`, the gitleaks secrets scan, then `pnpm test` (unit tests, 80% coverage floor), and then the end-to-end tests (smoke, battlefield, placement, combat, waves, upgrades) via `pnpm test:e2e`, browser bridged per the Harness note in `docs/STATUS.md`. `pnpm check:fast` — and therefore CI — skips the e2e, so a green CI run doesn't replace running `pnpm check` yourself.

**Playwright and the browser are preinstalled — never install them.** `@playwright/test` and the Chromium builds at `/ms-playwright` come with the container, so an agent never installs Playwright or a browser: no adding or upgrading the Playwright package, no `playwright install`, no download — not even when Playwright's own error message suggests one. Run the e2e through the bridge (`PLAYWRIGHT_BROWSERS_PATH=/ms-playwright`; `scripts/check.sh` sets it by default). The e2e browser's build numbers live in the docs, not in the scripts or the config — the Harness note in `docs/STATUS.md` documents the installed Playwright's version and the browser build it expects, and the build `/ms-playwright` actually holds. Before the first e2e run in a session, compare `ls /ms-playwright` with the note: if the note is stale, update it (and every other doc that carries the build numbers) to the build that is actually installed, and only then run the e2e per the note. Never hardcode a build into a script to work around a mismatch. If the e2e can't find or launch a browser, do not install: try to find what is actually there — the installed Playwright version (the project's `node_modules`, and a global install if one exists), the chromium revision it expects (the local `playwright-core`'s `browsers.json`), and `ls /ms-playwright` (both the `chromium-*` and the `chromium_headless_shell-*` builds) — and run once with the bridge. If that still fails, stop and report to the user that Playwright can't work, with the details: the versions found, the expected revision, the directory's contents, and the exact error.

The reviewer can't run the e2e or the production build (its shell allowlist: read commands, `pnpm check:fast`, `pnpm test`, `node -e` — `.opencode/agents/reviewer.md`), so those claims reach the review Unconfirmed. At Deploy, before the merge: run `pnpm build` and `pnpm test:e2e` (browser bridged per the Harness note in `docs/STATUS.md`) and record the result in the change's `review.md`.

When a change alters something tests state, search all the tests for it, not only the area's own, and list each one in the plan's Files that change.

Hooks: a git pre-commit hook runs format, lint, types and the secrets scan. Don't skip a hook with `--no-verify`. On every push, CI runs the secrets scan and then `pnpm check:fast`.

## Agents, skills and commands

- Subagents (`.opencode/agents/`): `reviewer`, `ui-check`, `independent-reviewer`, `integration-reviewer`. All report only; `reviewer` and `ui-check` run read-only.
- Skills (`.opencode/skills/`): one per lifecycle stage — bootstrap, plan-intent, design-spec, build-plan, build-implement, test-verify, deploy-review, improve-harness, maintain — plus split-spec, prepare-main, parallel-worktrees, merge-changes and design-system.
- Commands (`.opencode/commands/`): the default stage prompts (`/plan`, `/design`, `/build-plan`, `/build-implement`, `/test`, `/deploy-review`, `/deploy-fix`, …).

## The lifecycle

Plan, Design, Build, Test, Deploy, Maintain, one branch per change. The full kit — guides, stage prompts, skills, agents, templates — is vendored at `docs/ai-sdlc/`. The harness must exist before the first Build: if `pnpm check` doesn't, run `docs/ai-sdlc/prompts/harness-setup.md` first.
