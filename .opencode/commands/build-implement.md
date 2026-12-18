---
description: Stage 3b (Build, implement) — implement plan.md in a fresh session, writing and running the Proof tests
---

# Stage 3b: Build, implement

Check you're on the change's branch (`git branch` shows `* <branch>`). Then **start a fresh session** with a clean context.

Implement the plan.md for this branch, in docs/changes/, following its order of work. Write the tests in its Proof section and run them as you go. When the plan is done, follow "Close the build" in docs/ai-sdlc/skills/build-implement/SKILL.md: show me a table of each spec id this change adds or changes and the test that proves it, list the ids with no test, list anything you built that the plan and spec don't say, and update docs/STATUS.md. Leave the commits to me.

This is the longest step. If a usage limit stops the build, wait for it to reset and carry on in the same session.

## On a small or cheap model

One phase per fresh session:

Implement phase <n> of docs/changes/<branch>/plan.md only. Write its tests and run pnpm check:fast. Stop when the phase passes. Leave the commits to me.

and commit after each phase: `Build: phase 1`, `Build: phase 2`, and so on.
