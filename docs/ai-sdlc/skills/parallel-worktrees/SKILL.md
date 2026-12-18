---
name: parallel-worktrees
description: Creates one git worktree per change so several agents build in parallel, each on its own branch, and explains how to work in and clean up each. Use after prepare-main, when intents for the parallel changes exist.
---

# Parallel worktrees

## Steps

1. From the base branch's folder, one command per change:
   ```
   git worktree add ../{{PROJECT}}-<change> -b <change>
   ```
   `git worktree list` shows the folders and branches.
2. Open each folder in its own editor window. A new worktree has every tracked file and nothing git ignores, so run `{{INSTALL_COMMAND}}` in each. Secrets files stay in the main folder. The local copy needs none.
3. Start an agent in each. Run the lifecycle (plan-intent to deploy-review) in each worktree, with all Plan prompts given at once.
4. `{{DEV_COMMAND}}` uses fixed ports. In a second folder, set the port variables (`{{PORT_VARS}}`) so it doesn't collide.
5. When all are done, hand to merge-changes. Afterwards remove each worktree (close editors in it first), then `git branch -d <change>`.

## Facts to remember

- Worktrees share one repository: branches, history, config and hooks. A commit in one is visible in the others, with no push or pull.
- A branch can be checked out in only one worktree at a time. That failing checkout is on purpose.
- Where an agent tool makes its own worktrees (for subagents), they live in a tool-managed folder, usually git-ignored, on their own branches.
- Rehearse in a throwaway repo first.

Guide: [../../guides/team-workflow.md](../../guides/team-workflow.md).
