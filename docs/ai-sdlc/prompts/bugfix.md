# Small changes and bug fixes

For a change that is a fix, not a feature: a wrong result, a crash, a typo, a copy change. Use it when the spec already says the right thing and the code doesn't do it. If the fix needs the spec to say something new, it is a feature: use the full stages.

Work on a branch named after the fix, with `docs/changes/<branch>/intent.md` as usual, but keep it to a short Problem and Success criteria. Skip Design unless the spec was wrong. Skip `plan.md` when the fix touches about three files or fewer.

**Start a fresh session** and say what you saw:

```
This is a bug fix, not a feature. What I saw: {{what happened, what I expected, how to reproduce}}.

1. Write docs/changes/<branch>/intent.md with Problem and Success criteria only (the last criterion: the bug no longer happens when I use the product the way I did above).
2. Reproduce it first. Write a test that fails for the reason I described, and show me it failing. Find the root cause and show me the evidence before you fix anything.
3. Fix the cause, not the symptom. Don't retry, lengthen a timeout, loosen an assertion or delete a test.
4. Update docs/STATUS.md. Run {{CHECK_COMMAND}}. If docs/spec.md was wrong or silent, tell me instead of editing it.

Leave the commits to me.
```

```
git add .
git commit -m "Fix: <what went wrong>"
```

Then run Test (stage 4), and Deploy (stage 5) as normal. The review still runs on a small fix, because a fix can break something nearby. For a failure that shows only under load or after a merge, use [team-bug-rootcause](team-bug-rootcause.md).
