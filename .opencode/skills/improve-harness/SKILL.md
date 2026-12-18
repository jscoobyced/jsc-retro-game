---
name: improve-harness
description: Runs docs/IMPROVE.md at Deploy, after review fixes and before merge. Turns repeated mistakes into rules or checks, logs one-off mistakes under "Seen once", removes stale guidance and improves itself. Use at the end of every change.
---

# Improve the harness

**Use when:** the review fixes are done and you're about to merge. **Changes only the harness:** AGENTS.md, docs/REVIEW.md, hooks, checks, docs/IMPROVE.md, docs/STATUS.md. Never application code. Never `docs/STANDARDS.md` (suggest changes to the owner instead).

## Steps

Follow `docs/IMPROVE.md`, which is [docs/ai-sdlc/templates/IMPROVE.md](docs/ai-sdlc/templates/IMPROVE.md) in the repo:

1. Look at what went wrong: the review's findings, the owner's corrections, what the checks and hooks caught. Read session logs for what the owner had to say twice.
2. A mistake that happened **twice** becomes a rule in AGENTS.md or REVIEW.md, or a check. If a tool can catch it, prefer the tool.
3. A mistake that happened **once** goes in "Seen once" with the change it came from and the fix if it returns. Remove entries that became rules.
4. Remove anything out of date.
5. Say what this run changed in `docs/STATUS.md`.
6. Improve `docs/IMPROVE.md` itself. This is always the last step.

## Guardrails

- If review findings are still open, say so first and leave them to the review fixes.
- Never add a rule that weakens a check.
- Don't count the improve session's own searches as evidence.
- Leave the commits to the owner.

Default prompt: [docs/ai-sdlc/prompts/5-deploy-improve.md](docs/ai-sdlc/prompts/5-deploy-improve.md).
