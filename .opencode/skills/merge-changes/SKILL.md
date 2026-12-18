---
name: merge-changes
description: Merges parallel changes into the base branch one at a time in the order they finish, resolving conflicts, running checks after every merge, tracking down flaky post-merge failures by root cause, and reviewing the batch together. Use after parallel changes finish Deploy.
---

# Merge parallel changes

## Steps

1. Tag the base branch before the first merge: `git tag before-<batch> main`.
2. Merge the first finished change: `git merge --no-ff <change>` in the base folder.
3. For each other change, in its worktree: `git merge main`. On conflicts, **fresh session** and use [docs/ai-sdlc/prompts/team-merge.md](docs/ai-sdlc/prompts/team-merge.md): resolve each so both changes keep working, reading both intents. Then `git add .`, `git commit --no-edit`, `pnpm check:fast`.
4. If a check fails, give the agent the error and ask for the root cause. Text merges can be clean and still break the product. Then run the full `pnpm check` and merge with `--no-ff`.
5. **A test that fails only sometimes** is still a bug. Use [docs/ai-sdlc/prompts/team-bug-rootcause.md](docs/ai-sdlc/prompts/team-bug-rootcause.md): evidence first, a test that fails without the fix, then the fix. Reject retries and timeout bumps.
6. After all merged, run the `integration-reviewer` from the tag to the base branch. Fix bugs now. Plan a refactor change for duplication (two features that each built the same panel, formatter or PDF), a data change if the sample data needs one story, then run Stage 6.
7. Clean up worktrees and branches. Run `pnpm check` once more on the base branch.

## Guardrails

- One merge at a time. Run the check between merges.
- Never resolve a conflict by dropping one side's behavior without reading its intent.
- Never use a forced push without the owner's say so.

Guide: [docs/ai-sdlc/guides/team-workflow.md](docs/ai-sdlc/guides/team-workflow.md).
