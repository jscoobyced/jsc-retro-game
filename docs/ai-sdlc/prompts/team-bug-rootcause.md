# Team: a bug that only shows sometimes

For a test that fails only under load, or only after a merge. Do not let the agent "fix" it by retrying, lengthening a timeout or deleting the test.

**Start a fresh session** and say exactly what you saw:

```
After merging {{BASE_BRANCH}} into this branch, {{CHECK_COMMAND}} failed one test that had passed in {{FAST_CHECK_COMMAND}} a few minutes before: "{{test name}}" in {{file}}, with "{{error line}}". Run on its own, it passed {{n}} times out of {{n}}, so it seems to fail only when the computer is busy. Find the root cause and show me the evidence before you fix anything. Then write a test that fails without the fix, fix it and run {{CHECK_COMMAND}}. Leave the commits to me.
```

Read its evidence before you let it fix anything. Good evidence is a trace or repeated runs that show the cause (for example a form that goes back to old values for a moment after every save), not a guess.

```
git add .
git commit -m "Fix: <what went wrong>"
```

If your build fails a different way, or not at all, use the same prompt with what you saw in place of the first sentences.
