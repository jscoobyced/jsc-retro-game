# Status

## Where we are

The scaffold: the AI-SDLC harness, the tooling and the checks are in place. No product yet — the spec is an empty index, and the first `intent.md` starts the lifecycle. `pnpm check` passes.

## How to run it

```
pnpm install      # once (also sets git core.hooksPath)
pnpm dev          # run on this computer
pnpm check        # everything, before calling work finished
pnpm check:fast   # without the slow tests, as you go
pnpm test         # the unit tests only
```

Requires Node 26 and gitleaks (https://github.com/gitleaks/gitleaks). Install pnpm with `npm install -g pnpm` (the only npm use).

## Done

- **Scaffold (no branch folder):** the kit vendored at `docs/ai-sdlc/`; `AGENTS.md` and the supporting docs; the Vite + TypeScript + Vitest + ESLint + Prettier + gitleaks harness with `pnpm check`; the pre-commit hook; CI; the OpenCode agents, skills and commands.

## Review notes

None yet — the first review runs at the Deploy of the first change.

## Harness

- `pnpm check`: gitleaks, prettier check, eslint (typescript-eslint recommended, complexity ≤ 15), `tsc --noEmit`, vitest with an 80% coverage floor over `src/` (the DOM entry `src/main.ts` is excluded until the first browser e2e test — see the shortcut note in `vite.config.ts`).
- `pnpm check:fast`: identical today; end-to-end tests will run only in `pnpm check`.
- Pre-commit hook: format, lint, types, secrets scan (no tests).
- CI (GitHub Actions): secrets scan first, then `pnpm check:fast`, Node 26, pnpm.
- What is missing, on purpose: end-to-end tests (none yet); a browser-automation tool for the `ui-check` agent (not configured in this environment — until then the UI check is manual); a second model for the reviewers (only one model is configured, so the reviewer runs on the builder's model).

## Ideas for later

-
