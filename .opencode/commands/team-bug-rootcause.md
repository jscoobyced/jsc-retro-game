---
description: Team — a bug that only shows under load or after a merge; evidence and root cause before any fix
---

# Team: a bug that only shows sometimes

For a test that fails only under load, or only after a merge. Do not let the agent "fix" it by retrying, lengthening a timeout or deleting the test.

**Start a fresh session** and say exactly what you saw:

What I saw: $ARGUMENTS

After merging main into this branch, pnpm check failed one test that had passed in pnpm check:fast a few minutes before: "<test name>" in <file>, with "<error line>". Run on its own, it passed <n> times out of <n>, so it seems to fail only when the computer is busy. Find the root cause and show me the evidence before you fix anything. Then write a test that fails without the fix, fix it and run pnpm check. Leave the commits to me.

Read its evidence before you let it fix anything. Good evidence is a trace or repeated runs that show the cause (for example a form that goes back to old values for a moment after every save), not a guess.

If your build fails a different way, or not at all, use the same prompt with what you saw in place of the first sentences.
