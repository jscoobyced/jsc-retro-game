<!--
TEMPLATE: docs/TECH_STACK.md
High-level stack and the commands every agent should use. Prefer popular, well-supported libraries to custom code. Delete these comments.
-->

This project will use the following high level technical stack:

1. {{Frontend language, framework, bundler}}, in `{{frontend_dir}}/`
2. {{Backend language, framework, package manager}}, in `{{backend_dir}}/`

How the parts talk: {{for example "the frontend gets its data from the backend's JSON API"}}. Where data lives: {{database and access layer, and any rule such as "no raw SQL"}}.

Prefer popular, well-supported libraries to custom code, such as for data tables, charts and drag-and-drop. Don't hand-roll what a mature library does well.

Where it runs: {{local now, hosted later, with what}}.

Commands live in one place, {{package.json scripts or Makefile}}, and work the same on every operating system the team uses:

- `{{DEV_COMMAND}}` starts everything
- `{{CHECK_COMMAND}}` runs every check and test and fails if any fails
- `{{FAST_CHECK_COMMAND}}` is the same without the slow end-to-end tests
- `{{SEED_COMMAND}}` resets the data to the sample data

Testing will cover:

1. Unit tests for the frontend, using {{tool}}
2. Unit tests for the backend, using {{tool}}
3. End-to-end tests of the whole app in a real browser, in `e2e/`, using {{tool}}. They start the app themselves, so the check command needs nothing else running.

The tests use a database of their own, so running them never changes your data.
