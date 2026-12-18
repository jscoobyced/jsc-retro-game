# Lessons learned

Mistakes that happened in real runs of this process, and the fix that stuck. Put the ones that apply to your project into AGENTS.md, REVIEW.md or your checks. Start `docs/IMPROVE.md`'s "Seen once" list from this one if you like.

## Process

- **Review finds bugs every test missed.** That is what the stage is for. It doesn't mean the build failed.
- **A plan names its baseline.** "Compare with main" failed when the local `main` had no app yet. Plans name the branch's starting commit, from `git merge-base`.
- **The spec design can renumber ids by accident.** Putting a new requirement in the middle of a list moved ids that other files point to. A new requirement takes the next free id and an id in use never changes.
- **Two similar questions get different answers in code.** When a rule is applied on both the backend and the frontend (a default date, a rounding rule), share test cases that both sides read.
- **A fixable bug called "how the library works".** An accessibility bug was dismissed as library behavior and fixed in a few lines later. Before calling a bug "how a library works", try to fix it, and say what the fix would take.
- **A spec can ask for the wrong thing.** A message styled like an input box looked like something to type in, and the UI check passed it because the spec asked for it. The UI check asks of anything that takes no input whether it could be taken for a box or a button, whatever the spec says.
- **Plans end at the build.** UI check, review and the improve step come after. A plan that mentions them makes the builder try to do them early.
- **Docs that describe CI go stale.** When CI changes, update AGENTS.md, the spec and STATUS.md in the same change.

## Harness

- **The stop hook can loop or flood.** It must block once and then let the agent stop. During a team build, one lead's hook ran the fast check over a hundred times for about 80 minutes, failing on teammates' unfinished files. The lead's hook skips while teammates work, and the lead runs the fast check at the end of each phase.
- **A "read-only" subagent needs a hook, not just a prompt.** Allow only commands that read, but still allow `grep`, `git show` and `git grep`, or its reviews miss things. Hooks in an agent file only run once the folder is trusted.
- **A UI-check screenshot in the project root gets committed** by the next `git add .`. Give it a git-ignored folder and block any other path with a hook.
- **A big model makes the UI check very slow.** Checking every page in both modes took 10 to 40 minutes on the largest model. Set a smaller model in the agent's file.
- **A reviewer that reads too little reports confidently.** A report that says it checked something it never opened is a gap. The reviewer lists "Not read", and the person reruns it on that part before acting.
- **The review report is read by guesswork.** When tests fail, keep a machine-readable report with each step and its duration, and say where it is in AGENTS.md.
- **New subagents need a restart** in tools that load them at session start.
- **gitleaks flags a git-ignored secrets file** as an API key. Allow the git-ignored secrets file and nothing else, and ask before changing the rule.
- **`python` in a comment.** A file told readers to run `python -m ...` in a project that runs Python through `uv`. Add a check that fails on any bare `python` or `pip`.

## Product and data

- **Slow on a remote database.** Every API call made 8 to 16 sequential round trips, and the server was in a different region from the database. Count round trips per screen, cap queries per call in a test, and put the server near the data.
- **A check the client controls.** The local mode decided a request was local by its Host header, which the sender sets. Review asks, for every check on who or where a request came from, whether the sender can set what it reads.
- **Money in whole cents**, never decimals, tax rounded once on the subtotal, and the backend computes every total and never trusts one from the browser.
- **Anything a user types appears as plain text** in generated documents, never as markup.
- **A number in the wrong font.** A shared component set every name in the body font, where numbers belong in the monospace font. Add a test that checks every page for text shaped like an id, an amount or a date.
- **Where a library can't render a character** (emoji, other scripts in a PDF), refuse it up front and say so.
- **A test that passes alone and fails busy.** See [working-safely.md](working-safely.md#tests-that-behave).

## Costs and limits

- Builds take hours. On a plan with five-hour limits, a long build can stop. Nothing is lost: carry on in the same session after the reset, or reopen the last session.
- Prefer a mid-size model for most work and keep the largest for design and review. Run the reviewer on a different model from the builder.
- One large model-run in the cloud can take two or three hours. Run one at a time on a small plan.
