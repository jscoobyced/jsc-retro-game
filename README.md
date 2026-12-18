# AI-SDLC harness template

A GitHub template that scaffolds a project with a complete AI development harness: the app
skeleton, the checks, the git hooks, CI, and the [AI-SDLC kit](docs/ai-sdlc/) — one lifecycle for
every change, built with a coding agent: **Plan, Design, Build, Test, Deploy, Maintain**.

Use **Use this template** on this repo's GitHub page to create your own. The repo is the memory:
each change lives on its own branch with its own folder in `docs/changes/`, and the first
`intent.md` you write defines the product.

## What you get

| Piece        | Where                                                 | What it does                                                                        |
| ------------ | ----------------------------------------------------- | ----------------------------------------------------------------------------------- |
| App skeleton | `src/`, `tests/`, `vite.config.ts`                    | Plain TypeScript (strict), no framework; Vite dev server; Vitest                    |
| Checks       | `scripts/check.sh`                                    | `pnpm check`: gitleaks → prettier → eslint → tsc → unit tests (80% coverage)        |
| Git hooks    | `.githooks/pre-commit`                                | Format, lint, types, secrets scan on commit (wired automatically by `pnpm install`) |
| CI           | `.github/workflows/check.yml`                         | Secrets scan + `pnpm check:fast` on every push                                      |
| AI-SDLC kit  | `docs/ai-sdlc/`                                       | Guides, stage prompts, skills, agents, doc templates — plain markdown, tool-neutral |
| Agent wiring | `.opencode/`                                          | OpenCode subagents, one skill per stage, one command per stage (`/plan`, …)         |
| Agent env    | `opencode.sh`, `docker-compose.yml`, `opencode.jsonc` | Run the agent in a container with a local model (llama.cpp)                         |
| Product docs | `docs/`                                               | `spec.md` (empty index until the first change), `STATUS.md`, `TECH_STACK.md`, …     |

## Quick start

Requires Node 26 and pnpm (`npm install -g pnpm`). gitleaks ships in `bin/`, nothing else to
install.

```sh
pnpm install   # once; also wires the git hooks
pnpm dev       # http://localhost:5173
pnpm check     # everything, before calling work finished
```

Then start the lifecycle: create a branch, write its intent in `docs/changes/<branch>/intent.md`,
and run the stages.

## Run the agent

The intended way to work here is with a coding agent (OpenCode) in a container:

```sh
./opencode.sh
```

It creates a default `opencode.jsonc` and `docker-compose.yml` on first run (review and
customize), pulls the `jscdroiddev/jsc-opencode-dev` image, and drops you into a bash in the
container with the repo mounted. Inside, `pnpm dev`, `pnpm check` and the stage commands
(`/plan`, `/design`, `/build-plan`, `/build-implement`, `/test`, `/deploy-review`, `/maintain`)
are ready.

## The lifecycle

| Stage      | Output                                | Command                           |
| ---------- | ------------------------------------- | --------------------------------- |
| 1 Plan     | `intent.md`                           | `/plan`                           |
| 2 Design   | spec updated                          | `/design`                         |
| 3 Build    | `plan.md`, then code                  | `/build-plan`, `/build-implement` |
| 4 Test     | checks green, `ui-check.md`           | `/test`                           |
| 5 Deploy   | `review.md`, fixes, merge into `main` | `/deploy-review`                  |
| 6 Maintain | ideas in `STATUS.md`                  | `/maintain`                       |

Authority order: intent over spec over plan. Fresh sessions for Build and Review; the reviewer
is a subagent that reports only. Details: [guides/lifecycle.md](docs/ai-sdlc/guides/lifecycle.md).

## Commands

| Command           | What                                                        |
| ----------------- | ----------------------------------------------------------- |
| `pnpm dev`        | Dev server at http://localhost:5173                         |
| `pnpm check`      | Secrets, format, lint, types, unit tests (+ e2e when added) |
| `pnpm check:fast` | Same without the slow tests (identical until e2e exists)    |
| `pnpm test`       | Unit tests only                                             |
| `pnpm format`     | Fix formatting                                              |

## First steps in a new repo

1. `pnpm install`
2. Decide the product: write the first `intent.md` (a fresh branch, `docs/changes/<branch>/`)
3. Run the stages one by one; the kit tells the agent what to do at each step

## Where to read more

- [`AGENTS.md`](AGENTS.md) — the root instructions the agent reads first
- [`docs/ai-sdlc/README.md`](docs/ai-sdlc/README.md) — the kit: what's inside, how to adopt it
- [`docs/ai-sdlc/guides/`](docs/ai-sdlc/guides/) — lifecycle, repo-as-memory, harness
  engineering, working safely, team workflow
- [`docs/STATUS.md`](docs/STATUS.md) — what's done, how to run it, ideas for later
