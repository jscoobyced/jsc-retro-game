# Working as a team, with parallel agents

One person with one agent follows the lifecycle in [lifecycle.md](lifecycle.md). A team adds three things: a prepared `main`, one worktree per change, and a disciplined merge.

## Roles

| Role                           | Does                                                                                                                                                   |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Lead**                       | Prepares `main` first. Decides shared design questions. Merges. Runs the full check before each merge.                                                 |
| **Developer** (one per change) | Owns one change end to end in its own worktree with its own agent: Plan to Deploy.                                                                     |
| **Integration lead**           | Merges changes in the order they finish, resolves conflicts, tracks down bugs that appear only after merging, and reviews the merged changes together. |

One person can play all of them. The process is the same.

## Git worktrees in two minutes

A worktree is another folder on the same repository, with its own branch checked out.

```
git worktree add ../{{PROJECT}}-<change> -b <change>
git worktree list
```

- Both folders share one repository: branches, history, config and hooks. A commit in one is visible in the other with no push or pull.
- A branch can be checked out in only one worktree at a time. `git checkout <change>` in the other folder fails on purpose.
- A new worktree has every tracked file and nothing git ignores. Install dependencies in each (`{{INSTALL_COMMAND}}`). Secrets files stay in the main folder.
- Remove it when done, after closing editors open in it: `git worktree remove ../{{PROJECT}}-<change>`, then `git branch -d <change>`.
- Practice in a throwaway repo first.

## Step 1: Prepare main (the lead)

Before developers start, find what two or more changes would each have to build in code they share, and make those changes once, on a `prepare` branch, merged into `main` first. Use [../prompts/team-prepare-main.md](../prompts/team-prepare-main.md).

Typical items:

- Move code any area would need (who added a record, request validation, form error display) out of the first area's folder to the top level, so a new area never imports the first one. Behavior doesn't change. The spec and layout tests are updated.
- Make test setup safe for parallel runs: each worktree's tests take their own ports and databases, with nothing to set by hand.
- If many agents share one machine, make runs take turns (at most two at once, the rest wait and say so) and keep timing-sensitive tests reliable.

Leave on purpose, for after the merge, anything that two changes each build in their own way and that is better designed with both in view (for example two features that each add a panel to the same page). Plan a refactor for that afterward.

## Step 2: One worktree per change

Each developer runs the lifecycle in their own worktree with their own agent. Write the intents first and give every agent its Plan prompt at once.

Keep `plan.md`'s Files that change **grouped by part**, so different agents can own different parts without editing the same file.

## Step 3: Merge, in the order they finish

Tag `main` before the first merge so the whole batch can be reviewed later (`git tag before-<batch> main`).

For each change, in order:

1. In `main`'s folder: merge the first change with `git merge --no-ff <change>`.
2. In each other change's worktree: `git merge main`. If git stops on conflicts, start a fresh session and use [../prompts/team-merge.md](../prompts/team-merge.md).
3. Run `{{FAST_CHECK_COMMAND}}`. If it fails, give the agent the error, ask for the root cause, and run `{{CHECK_COMMAND}}`.
4. Run the full `{{CHECK_COMMAND}}`, then merge into `main`.

## Shared files will conflict: expect it

Every change edits `docs/spec.md` (the index, terms, "Not yet") and `docs/STATUS.md` (the "Done" list). Those two files conflict at nearly every merge. Reduce it:

- Put each change's detail in its own area file in `docs/specs/`, and touch `docs/spec.md` only for the summary lines the change really alters.
- When they still conflict, keep both sides' lines: the conflict is almost always two additions, not a disagreement. Keep every requirement id, and give a new requirement the next free id if two changes took the same one.

## A bug that only shows sometimes

After merging, the fast check passes but the full check fails a test that passed minutes ago, and passes alone 15 out of 15 times. It is still a bug. Use [../prompts/team-bug-rootcause.md](../prompts/team-bug-rootcause.md): evidence first, then a test that fails without the fix, then the fix.

## Step 4: Review the batch together

Review the merged changes as one, from the tag to the branch, looking most for code that does the same job twice and for bugs where the changes meet. Use the `integration-reviewer` agent. Then run the refactor that brings duplicated parts together, and a data task if the sample data needs one story.

## Review depth by risk

Not every change deserves the same review. Rough guide:

| Risk                              | Review                                                                                                                            |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Low (copy, styling)               | Reviewer agent plus a skim                                                                                                        |
| Medium (a normal feature)         | Reviewer agent and a second-model independent review. The person checks the design (spec diff), the important code and the tests. |
| High (money, security, data loss) | All of the above, a person reads every changed file, and two people approve                                                       |

## Adoption across a team

Agree one process, one set of harness files and one review policy. Put them in the repo so every agent and every person starts from the same place.
