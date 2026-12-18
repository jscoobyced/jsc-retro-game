---
name: prepare-main
description: Team step before parallel work. Finds code that several planned changes would each have to build in shared code, moves it to the top level once, and makes the test setup safe for several agents running at once. Use before creating worktrees.
---

# Prepare main for parallel changes

**Use when:** two or more changes will be built at the same time. Done by the lead on a `prepare` branch.

## Steps

1. **Fresh session.** Read the planned intents with `docs/spec.md` and the code. List what two or more changes would each build or change in shared code, with which changes need it and what you'd change. Don't change anything yet.
2. The lead reads the list and answers any design questions. Anything two changes each build their own way, and that is better designed with both in view, stays for a refactor after the merges.
3. Make the shared changes without changing behavior: move code any area would need out of the first area's folder, so a new area never imports it. Update the spec and layout tests. Run `pnpm check`.
4. **Fresh session.** Make the tests run side by side: each worktree takes its own ports and databases with nothing to set by hand, and speed tests stay reliable under load. With three or more agents on one machine, make runs take turns (at most two at once, the rest wait and say so).
5. Prove it by running the check in several worktrees at once.
6. Merge `prepare` into the base branch with `--no-ff`.

## Output

Commits `Prepare: shared code for ...` and `Prepare: tests that run side by side`.

Prompts: [docs/ai-sdlc/prompts/team-prepare-main.md](docs/ai-sdlc/prompts/team-prepare-main.md). Guide: [docs/ai-sdlc/guides/team-workflow.md](docs/ai-sdlc/guides/team-workflow.md).
