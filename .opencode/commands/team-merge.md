---
description: Team — merge a change that has fallen behind, resolve conflicts, re-run the checks
---

# Team: merge a change that has fallen behind

In the change's worktree, after the first change is merged into main, the owner runs `git merge main`. If git stops and lists conflicts, **start a fresh session**, then:

Merging main into this branch stopped with conflicts. Resolve each one so that both changes keep working, keeping what each side added. Read both changes' intents in docs/changes/ first. In docs/spec.md and docs/STATUS.md, keep both sides' additions, and if two requirements took the same id, renumber the one from the branch being merged to the next free id and fix its references. Leave the commits to me.

Read what it changed. After the merge is committed, run pnpm check:fast.

If the check fails:

pnpm check:fast failed after merging main with this error: [paste the error]. Find the root cause, fix it and run pnpm check. Leave the commits to me.

Run `pnpm check` once more. Then, in the main folder, the owner merges the change (no fast-forward).

Git finds conflicts in text only. A clean text merge can still break the product, so always run the check after it.
