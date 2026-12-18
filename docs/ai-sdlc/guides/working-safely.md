# Working safely on someone's computer

The working tree holds the owner's uncommitted work, and the local database holds their records. Git can't give either back. These rules go into AGENTS.md (see [../templates/AGENTS.md](../templates/AGENTS.md)).

## Git

- **The owner makes the commits.** Don't commit unless asked, and don't put commits in a plan.
- **Never undo with git.** To prove a test fails, break the code in your own copy of the file and put your copy back. Don't use `git checkout --`, `git restore` or `git stash`, which also throw away the uncommitted work in that file.
- **Leave the index alone.** Move, rename and delete files with `mv` and `rm`, not `git mv` or `git rm`. Those stage the change, and undoing that with `git reset` also unstages whatever the owner had staged.
- **No `--no-verify`.** Don't skip the pre-commit hook.
- **No forced pushes** without the owner saying so.

## Data and processes

- **Run the product on a temporary database** unless the owner asks for their own, for example `{{DB_PATH_VAR}}=<scratchpad>/data.db {{DEV_COMMAND}}`. Migrations upgrade whatever database the product starts on, and nothing takes them back.
- **Stop what you start.** Stop every server and background command before you end your turn and check its ports are free. Stop it by its own process id, never by a name. `pkill -f <script>` also stops the owner's instance and every other worktree's. If the owner wants one left running, say that it is and how to stop it.
- **Use the scratchpad** for temporary files, not the project folder.

## Secrets

- Never read, edit or print the secrets file. The owner writes it. A hook blocks it.
- Never ask the owner to paste a key into the chat.
- A check that decides where a request came from must not trust something the sender sets (for example a Host header).

## Shell gotchas

(Add the ones that match your shell. These came from real sessions.)

- In zsh, an unquoted word that starts with `=`, such as `=====`, stops the whole command line. Quote it.
- In zsh, an unquoted glob that matches nothing, such as `--include=*.ts`, stops the command it's in, a whole `for` loop included. Quote it.
- A command kept in a variable runs as one word, so `P="psql -h /tmp"; $P` isn't found. Use a function for a command you repeat.
- macOS has no `timeout` command. For a long run, start it in the background or use the longest timeout the shell tool allows.
- Run Python through the project's environment tool (`uv run ...`), never bare `python` or `pip`. Add a hook or check that fails on a bare call.

## Tests that behave

- In an end-to-end test, wait for the exact thing the next step needs (the row, the reply to the save), never for "the page to load" or "the network to go quiet". Those return at once on a page that has already loaded, so the test passes alone and fails under a full run.
- Name test records after the test, so two tests on the same worker can't find each other's data.
- A test that passes on the second run still failed for a reason. Find the failed step before you rerun, because the next run replaces the report.
- When a change alters something tests state, such as the number of sections, search all the tests for it, not only the area's own, and list each in the plan's Files that change.
