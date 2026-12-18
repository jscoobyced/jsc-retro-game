# CI recipe

One job, named `check`, on every push to any branch.

1. **Install the secrets scanner and run it across the whole repo first**, before anything else is installed, so a leaked secret fails the run straight away. Pin the version and verify its checksum.
2. Install the language runtimes and package managers. Pin action versions to full version numbers where the action publishes no major tags. Let tools install their latest version unless you need to pin.
3. Run `{{FAST_CHECK_COMMAND}}`. Leave the slow end-to-end tests out of CI. They run only in `{{CHECK_COMMAND}}` on the person's computer, so run it before every merge.
4. Take out any step that only the end-to-end tests need (browser install, report upload) and update the docs that describe CI.
5. Add no secrets. CI must pass with none.

## Notes

- If CI fails but the local run passes, the runner is a smaller machine on another operating system. Read the error, find the root cause, fix it on the branch and push again. Don't skip or weaken the test.
- Branches pushed by a bot using the workflow's own token don't trigger CI. Post a status check from the bot's own job instead.
- CI is the backstop for a skipped hook. Don't rely on it alone.
