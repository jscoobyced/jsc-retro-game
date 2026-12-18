---
name: deploy-review
description: Stage 5 (Deploy). Reviews the branch with the reviewer agent against docs/REVIEW.md, fixes Important findings, optionally gets an independent second-model review, runs the improve routine, waits for CI and merges. Use after Test passes.
---

# Deploy: review, fix, improve, merge

## Steps

1. **Fresh session.** Run the `reviewer` agent against the base branch. Report only, skip style. Save its report as `docs/changes/<branch>/review.md`. If it says it left part of the change unread, rerun on that part.
2. Read the report. The review can find Important bugs that every test missed. That's what it's for.
3. In the same session, fix the **Important** findings only. Run `pnpm check`. The owner spot-checks the fixes. Commit `Deploy: review fixes`.
4. Medium and high risk changes: run the `independent-reviewer` with a different vendor's agent, then fix its Important findings. Commit `Deploy: independent review`.
5. Run the `improve-harness` skill. Commit `Deploy: harness improved`.
6. Push the branch. Wait for CI. If CI fails, give the agent the error, ask for the root cause, fix, rerun `pnpm check`, commit `Deploy: CI fix`, push.
7. Update `docs/STATUS.md` for this change: a Done section, the review notes and what became of each finding, and Where we are. Commit `Deploy: STATUS.md updated`.
8. When CI passes and the owner would merge it, merge into the base branch and delete the change's branch.

## Guardrails

- The reviewer changes nothing. Fixing is a separate step.
- Never merge with Important findings open.
- Never skip a hook (`--no-verify`) to get past a failure.

Prompts: [review](docs/ai-sdlc/prompts/5-deploy-review.md), [fix](docs/ai-sdlc/prompts/5-deploy-fix.md), [improve](docs/ai-sdlc/prompts/5-deploy-improve.md), [independent](docs/ai-sdlc/prompts/independent-review.md).
