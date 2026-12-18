---
description: Stage 5 (Deploy, fix) — fix the review's Important findings, handle CI failures, update STATUS.md, merge
---

# Stage 5: Deploy, fix

In the same session as the review:

Fix the Important findings in this branch's review.md, in docs/changes/. Run pnpm check when you're done. Leave the commits to me.

Spot check the fixes with your own judgment.

Then run the improve stage (docs/ai-sdlc/prompts/5-deploy-improve.md), push the branch, wait for CI, and merge.

## When CI fails

The CI run failed with this error: [paste the error]. Find the root cause, fix it and run pnpm check. Leave the commits to me.

Hosted CI runners are Linux on a small machine, so CI can fail on something your computer doesn't show. Don't skip or weaken the test.

## Update STATUS.md

Before you merge, in the same session:

Update docs/STATUS.md for this change: add a section under Done (what it added, the decisions that surprised, the folder in docs/changes/), record the review's findings and what became of them under Review notes, and update Where we are. Leave the commits to me.

## Merge

When CI passes, and you would merge it, the owner merges the branch into `main` and deletes it.
