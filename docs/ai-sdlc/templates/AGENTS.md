<!--
TEMPLATE: AGENTS.md (repo root)
The first file every agent reads. Keep it short and operational. Fill in the placeholders, delete the comments, and grow it only from mistakes the improve step finds.
-->

# {{PROJECT}}

<!-- One line on what this is. -->

Base branch: `{{BASE_BRANCH}}`. Changes merge into it, and reviews compare against it.

## Where to find things

Read `docs/spec.md` first. It summarizes the whole product as it stands today, holds the terms and quality rules every area shares, and indexes the area files in `docs/specs/`, which hold the detail. Then read only the area files the current change touches.

- `docs/STANDARDS.md`: how code is written in this repo. Follow it in every change
- `docs/TECH_STACK.md`: the stack
- `docs/STATUS.md`: what's done so far, and how to run it
- `docs/IMPROVE.md`: how to improve this harness. Follow it at Deploy, after the review fixes and before the merge
- `docs/REVIEW.md`: what a review checks, which the reviewer follows. If its report says it left part of the change unread, run it again on that part before anyone acts on the review

Each change has a folder, `docs/changes/<branch name>/`, holding its `intent.md` and `plan.md`, and later its `review.md` and `ui-check.md`. Read only the folder for the current branch. The others are records of past changes.

The intent wins over the spec, and the spec wins over the plan.

Update `docs/STATUS.md` when you finish a piece of work, and again at the end of Build, Test and Deploy. If the work adds or changes behavior, a file or a test, update every spec file it affects in the same change, so the spec still describes the whole product: the area files in `docs/specs/`, and `docs/spec.md` if the summary, terms, quality rules or index change. A new file also goes in the file tree in `docs/specs/architecture.md`, and a new test in `docs/specs/testing.md`. A new area gets its own file and a line in the index. A new requirement takes the next free id, and an id in use never changes.

The person who owns the branch makes the commits: the project owner, or on a team each developer in their own worktree. Don't commit unless asked, and don't put commits in a plan.

## Working on this computer

<!-- No database? Replace `{{DB_PATH}}` with "the owner's data" and delete the temporary-database line. -->

The working tree holds the owner's uncommitted work, and `{{DB_PATH}}` holds their records. Git can't give either back, so leave both as you found them.

- To prove a test fails, break the code from your own copy of the file and put your copy back after. Never undo through git (`git checkout --`, `git restore`, `git stash`).
- Move, rename and delete files with `mv` and `rm`, not `git mv` or `git rm`, and leave git's index as you found it.
- Run the app on a temporary database unless the person asks for their own: `{{DB_PATH_VAR}}=<scratchpad>/data.db {{DEV_COMMAND}}`.
- Stop every server and background command you start before you end your turn, and check its ports are free. Stop it by its own process ID, never by a name.
- Don't read, edit or print `{{SECRETS_FILE}}`. The owner writes it.
- {{SHELL_NOTES}}

## Checks and tests

Run `{{CHECK_COMMAND}}` from the project root before calling any work finished, and fix failures until it passes. Fix the code, not the rules: don't add disable comments, ignores or exclusions, or loosen a setting. If a rule doesn't suit this project, ask first.

It runs {{CHECKS_LIST}}, then everything `{{TEST_COMMAND}}` runs, ends with a summary, and exits with an error if any of them failed. `{{FORMAT_COMMAND}}` fixes the formatting. `{{FAST_CHECK_COMMAND}}` leaves out the end-to-end tests, for checking as you go.

`{{TEST_COMMAND}}` runs {{TEST_KINDS}}. Unit test coverage under {{COVERAGE_MIN}}% fails it. It uses its own temporary databases.

In an end-to-end test, wait for the exact thing the next step needs, never for the page to load or the network to go quiet.

When a change alters something tests state, such as the number of sections, search all the tests for it, not only the area's own, and list each one in the plan's Files that change.

Hooks run some of this for you: {{HOOKS_LIST}}. Don't skip a hook with `--no-verify`.

On every push, CI runs the secrets scan and then `{{FAST_CHECK_COMMAND}}`. CI leaves out the end-to-end tests, so a green CI run doesn't replace running `{{CHECK_COMMAND}}` yourself.

## The lifecycle

Plan, Design, Build, Test, Deploy, Maintain, one branch per change. Stage guides and prompts are in `skills/` and `prompts/` of the base kit, vendored at `docs/ai-sdlc/`. The harness (the check command, hooks and CI) must exist before the first Build: if `{{CHECK_COMMAND}}` doesn't, run `docs/ai-sdlc/prompts/harness-setup.md` first, or the lite version in `docs/ai-sdlc/templates/lite-harness.md`.
