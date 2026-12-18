---
name: build-implement
description: Stage 3b (Build, implement). Implements plan.md in order, writing and running the Proof tests as it goes. Use in a fresh session with a clean context, on the change's branch.
---

# Build: implement the plan

**Use when:** `plan.md` is agreed. **Run in a fresh session**, on the change's branch.

## Steps

1. Confirm the branch (`git branch` shows the change's branch) and that the harness exists: `pnpm check` runs. If it doesn't, stop and run [harness-setup](docs/ai-sdlc/prompts/harness-setup.md) or the [lite harness](docs/ai-sdlc/templates/lite-harness.md) first. Read `AGENTS.md`, the intent, the spec files the plan names, and `plan.md`.
2. Follow the plan's **Order of work**. For each phase: build it, write the Proof tests that belong to it, run `pnpm check:fast`, fix failures, then move on.
3. Anything the build adds that the spec doesn't say yet goes into the spec in the same change. A new file goes into `docs/specs/architecture.md`, a new test into `docs/specs/testing.md`.
4. When the plan is wrong, fix the plan too, and say so. Don't silently diverge.
5. Don't weaken a check to pass. Don't add disable comments, ignores or exclusions. Ask first.
6. Update `docs/STATUS.md` when a piece finishes, and at the end of the build.

## Close the build

Before you stop, do all of these and show the owner the result:

1. **Proof table.** For every row in the plan's Proof and every spec id this change adds or changes, name the test that proves it, as a table: id, test file and name. For an id with no test, write the test, or say so plainly in your reply and list the id under "Not tested" in `docs/specs/testing.md` with the reason. Never write in `docs/specs/testing.md` that a test exists when it doesn't.
2. **Extras.** Compare what you built with the plan and the spec. Anything you added that they don't say (an option, an environment variable, a script, a changed command) goes into the plan's "Things the build adds that the spec doesn't say yet" and into the spec in this change. Tell the owner what was added.
3. **Docs.** Every new file is in `docs/specs/architecture.md`, every new test is in `docs/specs/testing.md`, and `docs/STATUS.md` says what was built.
4. **Outside input.** For each way the product takes input from outside (a request, a file, a command line), try an empty, wrong-type and malformed value, and confirm a clean error and not a crash.

## Guardrails

- **Leave the commits to the owner.** Don't commit, stage or use git to undo. See [docs/ai-sdlc/guides/working-safely.md](docs/ai-sdlc/guides/working-safely.md).
- Run the product on a temporary database. Stop every process you started, by its process id.
- Stop after the closing step. UI check, review and improve come later.

## On a smaller model

One phase per fresh session, and the owner commits after each (`Build: phase 1`).

Default prompt: [docs/ai-sdlc/prompts/3-build-implement.md](docs/ai-sdlc/prompts/3-build-implement.md).
