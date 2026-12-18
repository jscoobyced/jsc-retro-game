# Hooks and permissions to set up

Describes behavior, not syntax. Every harness has its own way of expressing these (hooks, rules, git hooks, wrapper scripts). Where your tool can't do one, say so and use the git hook and CI, which work with any agent.

## Hooks

### 1. Pre-commit (git hook)

- **When:** before every commit, by anyone or anything.
- **Does:** format the staged files and re-add them, then run lint, type checks and the secrets scan. No tests, so it takes seconds.
- **Fails if:** the secrets scanner isn't installed (the message says how to install it).
- **Tooling:** a git-hook manager installed by the project's install command, so it is on for every clone and every worktree.

### 2. Run the fast check when the agent finishes a turn

- **When:** the agent ends its turn.
- **Does:** run `{{FAST_CHECK_COMMAND}} -- --failures-only`. A failure is sent back to the agent to fix.
- **Block once, then let it stop.** Track whether the hook already blocked this turn. Never loop.
- **Team caveat:** skip it for the lead while teammates are working, and run the fast check at the end of each phase instead.

### 3. Block edits to the secrets file

- **When:** before any file edit or shell command.
- **Does:** refuse any edit to `.env` (or your secrets file), and any shell command that names it.
- **Also deny reads** of it in the permission settings.

### 4. Run Python through the environment tool

- **When:** before a shell command.
- **Does:** refuse `python`, `python3` or `pip` unless run through `uv run` (or your tool's equivalent).

### 5. Read-only guard for the reviewer

- **When:** before each shell command the reviewer runs.
- **Does:** allow commands that read (`git diff`, `git log`, `git show`, `grep`, `ls`, `cat`), plus two kinds of run the reviewer needs to confirm a finding: the project's fast-check and test commands, and a one-line expression with an interpreter's eval flag (`node -e`, `python -c` through the environment tool). Reject anything that writes, anything that names the secrets file, any network tool, a redirect out of the expression, and command substitution (`$( )` and backticks). When it stops a command, it says what could be run instead.
- **Why allow runs:** without them the reviewer can't settle a date, parsing or crash finding, and files it as unconfirmed.
- **Why a hook:** a prompt isn't a guarantee. The hook is.

### 6. Folder guard for the UI checker

- **When:** before each browser-automation tool call that saves a file.
- **Does:** require the file path to start with the git-ignored screenshots folder (for example `.screenshots/`). Block anything else, so screenshots are never committed by `git add .`.

## Permissions

- **Allow:** the check command and other read-only commands you trust.
- **Ask:** `git push`, and anything that changes remote state.
- **Deny:** reading the secrets file.

## MCP and plugins

- A browser-automation server for UI checks, started in isolated mode so it doesn't share the person's profile.
- Any design plugin or skill the team uses.
- A database server, if any, connected read-only and to one project, so the agent can inspect but can't change. Changes go through migrations in git.

## Test each hook

For each hook, make it fail on purpose, see it stop, and tell the person how you tested it. For the secrets scan, add a fake key on a throwaway branch, see the pre-commit hook stop it, skip the hook, push, and see CI fail at the secrets step. Delete the branch locally and remotely.
