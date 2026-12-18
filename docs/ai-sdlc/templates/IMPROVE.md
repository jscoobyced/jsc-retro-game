<!--
TEMPLATE: docs/IMPROVE.md
Run at Deploy, after the review fixes and before the merge. It changes only the harness. Start with an empty "Seen once" list, or seed it from guides/lessons-learned.md.
Adapt step 1's list of places to look to your agent's session logs.
-->

# Improve the harness

Run this at Deploy, after the review fixes and before the merge. It changes only the harness: AGENTS.md, docs/REVIEW.md, hooks, checks and this file. If review findings are still open, or the review says it left part of the change unread, say so first and leave them to the review fixes.

1. Look at what went wrong on this change: the review's findings, what the person corrected and what the checks caught. Look in:
   - the review's report, including what it says it didn't read, and the review sections of docs/STATUS.md
   - the person's own messages in the coding agent's session logs, for anything they had to correct or say more than once (leave out teammate messages and task notifications)
   - the hook results and failed checks in those logs, and anything the agent says it got wrong. A tool call that a hook or permission check stopped is in the call's result, so look there for what was stopped and what the agent did instead, the subagents' logs included
   - the agents' shell commands in those logs, for what the person never saw: servers started in the background, and anything run on the owner's data or working tree
   - the reasons agents gave for a failed test, such as load, another run or a page that reloaded. Search the earlier sessions for the reason as well as for the test
   - the harness changes on branches not merged yet, so this run doesn't make a fix another branch already has. Say in docs/STATUS.md what the merge will need to keep from both
2. For a mistake that has happened twice, in this change or across changes, add the correction to AGENTS.md or docs/REVIEW.md, or suggest a change to docs/STANDARDS.md for the person to make. If a tool can catch it, add it to the checks instead. Check "Seen once" below for earlier times, then search the earlier changes' sessions for the same commands or words. Count two mistakes with the same cause as one seen twice. If the person keeps saying something AGENTS.md already says, check whether an agent broke the rule before adding anything. A mistake that a hook or the agent already stops needs nothing more unless it did harm before it was stopped.
3. Add each mistake that has happened only once to "Seen once", with the change it came from and the fix you'd make if it comes back. Take out any that became a rule.
4. Remove anything out of date, in the harness docs and in docs/STATUS.md, such as a finding still marked open after it was fixed.
5. Say in docs/STATUS.md what this run changed.
6. Improve this file, so that the next round makes a better change. Keep this as the last step.

When you count a mistake in the logs, search the tool results and the person's messages, not whole entries, and leave out the session doing this run: its own searches hold the words they look for. A report that says it checked something it never opened is a gap in that report.

## Seen once

- **<change>, <short name>:** what happened. Fix if it comes back: the rule or check to add.
