---
description: Stage 4 (Test) — run the checks, the UI check, and walk the success criteria by hand
---

# Stage 4: Test

## Make one command run everything (first time only)

Make sure pnpm check runs all the unit and end-to-end tests and fails if any fail. Add it to AGENTS.md, run it, fix failures until it passes, and show me the output.

## Every change

Run pnpm check and fix failures until it passes. Then use the ui-check agent to check the pages this change adds or changes, signed in, and show me its report and the screenshots. Write ui-check's last report to ui-check.md in this branch's folder in docs/changes/.

## If the change has no screen

For an export, an API-only or CLI change, skip ui-check. Instead:

Run pnpm check. Then exercise the change the way a user of it would, with the real interface (the file it produces, the API call or the command), including the unhappy paths from intent.md. Show me the exact commands and outputs, and write them to test-notes.md in this branch's folder in docs/changes/.

Check the output by hand too: open the downloaded file, read the API reply.

If ui-check found problems that this change caused:

Fix the problems ui-check found that this change caused, then run pnpm check.

## Check the look against the mockup (first UI build)

Start the app, use the browser tool to compare it with the chosen mockup, and fix what differs. Show me the screenshots.

## Spec ids and ugly input

List every requirement id in the spec areas this change touches, with the test that proves each. Report any id with no test and any test the spec lists that doesn't exist. Then try each way the product takes outside input with an empty, wrong-type and malformed value, and show me what came back. Update docs/STATUS.md. Leave the commits to me.

## You

1. Run `pnpm check` yourself.
2. Start the app the way `docs/STATUS.md` says, open it and go through every success criterion in `intent.md` by hand, including the unhappy paths.
3. Try to break it: the ugly inputs, a double click, the back button, a refresh midway.
