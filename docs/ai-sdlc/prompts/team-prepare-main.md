# Team: prepare main

The lead does this first, on a `prepare` branch, before developers start. See [../guides/team-workflow.md](../guides/team-workflow.md).

## 1. Find the overlaps

**Start a fresh session.**

```
Today {{n}} developers will build {{change-1}}, {{change-2}} and {{change-3}} at the same time, each in its own worktree. Their intents are in {{where}}. Read them with docs/spec.md and the code, and list what two or more of them would each have to build or change in code they share, so I can make those changes once, first. For each, say which changes need it and what you'd change, keeping what the app does the same. Don't change anything yet.
```

Read the list. Leave on purpose, to bring together after the merges, anything that two changes each build in their own way and would be better designed with both in view. If the list asks you to decide something, put your answers first in the next message.

## 2. Make the shared changes

```
Make those changes on this branch, except {{the things to leave for after the merges}}. Don't change what the app does. Update the spec and the layout tests to match, and run {{CHECK_COMMAND}}. Leave the commits to me.
```

`git commit -m "Prepare: shared code for {{names}}"`

## 3. Tests that run side by side

**Start a fresh session.** Two or more agents will run the check at the same time on one computer.

```
Each agent runs {{CHECK_COMMAND}} when it finishes a piece of work, and the end-to-end tests use the same ports in every worktree, so two worktrees running it at the same time fail each other. Change the test setup so that each worktree's tests use ports no other worktree is using, with nothing to set by hand, and two worktrees on this computer can run {{CHECK_COMMAND}} at the same time and both pass. They share its cores and memory, so keep the speed tests reliable when that happens. Prove it by running {{CHECK_COMMAND}} in two worktrees at once. Leave the commits to me.
```

`git commit -m "Prepare: tests that run side by side"`

With three or more agents:

```
Three or four agents will work on this computer at once, each in its own worktree, and each runs {{CHECK_COMMAND}} or {{FAST_CHECK_COMMAND}} when it finishes a piece of work. More than two test runs at once overload the computer, and tests time out. Make test runs take turns, so that no more than two run at once and the rest wait, saying they're waiting. Keep the speed tests reliable. Prove it by running {{CHECK_COMMAND}} in three worktrees at once. Leave the commits to me.
```

`git commit -m "Prepare: test runs take turns"`

(In a real team each developer has their own computer. This is only for one person playing the whole team.)

## 4. Merge it

```
git checkout {{BASE_BRANCH}}
git merge --no-ff prepare
git branch -d prepare
```

Then create the worktrees: [../skills/parallel-worktrees/SKILL.md](../skills/parallel-worktrees/SKILL.md).
