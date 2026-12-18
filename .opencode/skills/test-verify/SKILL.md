---
name: test-verify
description: Stage 4 (Test). Runs the full check command, runs the UI check on changed pages, fixes what the change broke, and walks the intent's success criteria. Use after the build and before review.
---

# Test: verify the change

## Steps

1. Make sure `pnpm check` exists, runs every check and test, and fails if any fail. If not, create it ([docs/ai-sdlc/prompts/harness-setup.md](docs/ai-sdlc/prompts/harness-setup.md)).
2. Run `pnpm check` and fix failures until it passes. Fix the code, never the rules.
3. For a failing end-to-end test, read the step that failed or took the time before rerunning, because the next run replaces the report. A test that passes the second time still failed for a reason.
4. If the change touches the UI, run the `ui-check` agent on the pages the change adds or changes, signed in to the local copy. Fix the problems it found that this change caused, rerun the check, and write its last report to `docs/changes/<branch>/ui-check.md`.
   **No screen** (export, API-only, CLI, background job): skip `ui-check`. Exercise the real interface instead (open the produced file, call the API, run the command), including unhappy paths, and write the commands and outputs to `docs/changes/<branch>/test-notes.md`.
5. First UI build: compare the running app with the chosen mockup and fix what differs.
6. **Spec ids with no test.** List every requirement id in the spec areas this change touches, and the test that proves each (the plan's Proof and `docs/specs/testing.md` say which). An id that no test would catch being false, or a test the spec lists that doesn't exist, is reported to the owner and fixed by adding the test or correcting the spec.
7. **Ugly input.** Try each way the product takes outside input with an empty, wrong-type and malformed value, in the real interface. A crash or a hang is a bug to fix before review.
8. Walk every success criterion in `intent.md` yourself, including unhappy paths, and tell the owner what you did. The owner does the same by hand.

## Output

Passing checks, and `ui-check.md` with screenshots (or `test-notes.md` when there is no screen). Update `docs/STATUS.md` with what was checked and what is open. Commit `Test: checks and ui-check`.

## Guardrails

- Don't change application data in the owner's database. Use a temporary one.
- Passing tests is necessary, not sufficient. Someone must use it end to end.

Default prompt: [docs/ai-sdlc/prompts/4-test.md](docs/ai-sdlc/prompts/4-test.md).
