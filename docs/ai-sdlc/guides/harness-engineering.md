# Harness engineering

The harness is everything around the model that makes its work reliable: the instructions it reads, the checks it must pass, the hooks that stop mistakes, the CI that catches what the hooks miss, and the routine that improves all of it. Set it up once, early, then improve it at every Deploy.

Four practices:

## 1. Shared capabilities

Tools the whole team needs are installed the same way by everyone: the secrets scanner, the browser-automation tool for UI checks, any plugin or skill the project depends on. Write the install steps in `docs/STATUS.md` or `AGENTS.md`. Keep secrets out of the repo and out of the agent's reach.

## 2. The repo as memory

See [repo-as-memory.md](repo-as-memory.md).

## 3. Enforced standards

Standards written in prose are suggestions. Make them checks.

- **`docs/STANDARDS.md`** is written by the owner in their own words: what they like, what they won't accept, what good looks like. A short file is fine. AGENTS.md points to it, and the review checks every change against it. Agents may add pointers to it but never edit it.
- **`{{CHECK_COMMAND}}`** is one command that runs everything and fails if anything fails: formatter, linter with the recommended rules plus accessibility, a complexity limit per function (15 is a good start), type checks, a secrets scan, then every test with a coverage floor (80% is a good start).
- **`{{FAST_CHECK_COMMAND}}`** runs the same without the slow end-to-end tests, for checking as you go.
- **`{{FORMAT_COMMAND}}`** fixes formatting.
- **Never weaken a rule to pass.** No disable comments, ignores or exclusions, no loosened settings. If a rule doesn't suit the project, ask first.

## 4. Feedback in the loop

Checks only help if they run at the right moments. See [templates/settings-hooks.md](../templates/settings-hooks.md) and [templates/ci.md](../templates/ci.md).

| Moment                          | What runs                                                             | Why                                                                                               |
| ------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Before each commit              | Format staged files, then lint, types and the secrets scan. No tests. | Seconds, so nobody skips it                                                                       |
| When the agent finishes a turn  | The fast check. A failure goes back to the agent, once.               | Agent fixes its own mistakes. It blocks once and then lets it stop, so it can never loop forever. |
| On any edit to the secrets file | Block                                                                 | Agents must never read or write real secrets                                                      |
| On every push                   | CI: secrets scan first, then the fast check                           | Catches what a skipped hook missed. Fails fast on a leaked secret.                                |
| Locally before merge            | The full check, with end-to-end tests                                 | CI is slower and leaves these out, so this is the only full run                                   |

Test the hooks. Add a fake secret on a throwaway branch, watch the pre-commit hook stop it, skip the hook, push, and watch CI fail at the secret scan. Delete the branch, locally and remotely.

## 5. The improve step

At Deploy, after the review fixes and before the merge, run `docs/IMPROVE.md`. It looks at what went wrong on this change (review findings, what the person corrected, what the checks caught), turns a mistake that happened _twice_ into a rule or a check, logs a mistake that happened _once_ under "Seen once", removes what is out of date, records what it changed, and finally improves itself. See [templates/IMPROVE.md](../templates/IMPROVE.md).

## Subagents

Two project subagents carry most of the review load. Run them on a different model from the main session, so a second opinion checks the work.

- **reviewer**: reads, runs read-only commands, never changes anything, reports by severity.
- **ui-check**: opens the running product in a real browser, screenshots each page, checks it against the design system and the spec, reports. Never changes code or data.

See [../agents/](../agents/). Enforce "read-only" with a hook that allows only commands that read, not just with the prompt.
