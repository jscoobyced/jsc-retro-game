This project will use the following high level technical stack:

1. TypeScript (strict) in `src/`, bundled and served by Vite. Plain TypeScript: no framework, no UI library
2. pnpm for packages, Node.js 26 LTS (npm is used only to install pnpm)

How the parts talk: a single static frontend; there is no backend. Where data lives: nowhere yet — the product is defined by the first intent; local data, if any, lives in the browser.

Prefer popular, well-supported libraries to custom code. Don't hand-roll what a mature library does well. A new dependency needs a reason in the plan.

Where it runs: locally now (`pnpm dev`), built with `pnpm build` to `dist/` for hosting later.

Commands live in `package.json` scripts and work the same on every operating system:

- `pnpm dev` starts the dev server at http://localhost:5173
- `pnpm check` runs every check and test and fails if any fails
- `pnpm check:fast` is the same without the slow end-to-end tests (there are none yet, so it is identical today)
- `pnpm test` runs the unit tests only
- `pnpm format` fixes the formatting

Testing will cover:

1. Unit tests in `tests/`, using Vitest. Coverage floor: 80%
2. End-to-end tests: none yet. The first change that needs them adds them, in a real browser, starting the app itself

The unit tests run in Node with no browser, so running them never changes anything outside the repo.
