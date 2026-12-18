# Team: merge a change that has fallen behind

In the change's worktree, after the first change is merged into main:

```
git merge {{BASE_BRANCH}}
```

If git stops and lists conflicts, **start a fresh session**, then:

```
Merging {{BASE_BRANCH}} into this branch stopped with conflicts. Resolve each one so that both changes keep working, keeping what each side added. Read both changes' intents in docs/changes/ first. In docs/spec.md and docs/STATUS.md, keep both sides' additions, and if two requirements took the same id, renumber the one from the branch being merged to the next free id and fix its references. Leave the commits to me.
```

Read what it changed, then:

```
git add .
git commit --no-edit
{{FAST_CHECK_COMMAND}}
```

If the check fails:

```
{{FAST_CHECK_COMMAND}} failed after merging {{BASE_BRANCH}} with this error: [paste the error]. Find the root cause, fix it and run {{CHECK_COMMAND}}. Leave the commits to me.
```

```
git add .
git commit -m "Merge: fix after merging main"
```

Run `{{CHECK_COMMAND}}` once more. Then, in the main folder:

```
git merge --no-ff <change>
```

Git finds conflicts in text only. A clean text merge can still break the product, so always run the check after it.
