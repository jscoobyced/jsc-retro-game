# JSC Tower Defense

A retro pixel-art tower defense game for the browser: mobile-first, landscape only,
playable with touch and mouse. Everything — including the pixel font — is bundled, so
nothing loads from outside the machine.

The current state is the MVP foundation: a main menu that starts a static test
battlefield (path, placeholder tower, placeholder enemy) with a HUD (health, currency,
wave, pause). No gameplay rules yet. See `docs/STATUS.md` for the state of things and
`docs/spec.md` for what the product is.

## Prerequisites

- Node 26
- pnpm (`npm install -g pnpm`)
- gitleaks (a copy ships in `bin/`, so nothing else to install)

## Commands

| Command           | What                                                                          |
| ----------------- | ----------------------------------------------------------------------------- |
| `pnpm install`    | Install dependencies (once, and in each new worktree)                         |
| `pnpm dev`        | Dev server at http://localhost:5173                                           |
| `pnpm build`      | Production build into `dist/`                                                 |
| `pnpm test`       | Unit tests only (Vitest, Node)                                                |
| `pnpm check:fast` | Secrets, format, lint, types, unit tests — no e2e                             |
| `pnpm check`      | Everything, before calling work finished                                      |
| `pnpm test:e2e`   | Playwright smoke test, manual — headless Chromium available in this container |
| `pnpm format`     | Fix formatting                                                                |

`pnpm test:e2e` starts the dev server itself (`playwright.config.ts`). A headless
Chromium is available in this container at `/ms-playwright`, but its build is newer
than the one the installed Playwright expects, so run it through the bridge
documented in `docs/STATUS.md` (Harness).

## Project structure

```text
index.html                  # the page: #app container + the game script
src/
  main.ts                   # entry: game creation, GameStateManager, rotate prompt, test seam
  styles/main.css           # page layout, font import, rotate-prompt styles
  game/
    config/game.config.ts   # Phaser config (960×540, FIT, pixel art, scenes)
    scenes/                 # BootScene → PreloadScene → MainMenuScene → GameScene
    ui/HUD.ts               # top bar: health, currency, wave, pause
    managers/GameStateManager.ts  # the single source of truth for game state
    events/GameEvents.ts    # typed event names and payloads
    utils/constants.ts      # design size + palette tokens
    utils/color.ts          # hex → numeric color for Phaser shapes
tests/
  unit/                     # Vitest unit tests (Node, no DOM)
  e2e/smoke.spec.ts         # Playwright smoke test (manual)
  helpers/phaser-node-shim.ts  # browser-global stubs so `import 'phaser'` works in Node
public/
  assets/sprites/, assets/ui/  # generated assets land here (empty in the MVP)
docs/
  spec.md, specs/           # the product spec (summary + area files)
  ART_BIBLE.md              # palette, pixel grid, outline and sprite conventions
  STATUS.md                 # state, how to run, ideas for later
  changes/mvp/              # intent + plan for the current change
playwright.config.ts        # e2e runner (webServer: pnpm dev)
```

## Development

This repo runs on an AI-SDLC harness: one branch per change, each with an `intent.md`
and a `plan.md` in `docs/changes/`, and the spec in `docs/specs/` as the single source
of product truth. See `AGENTS.md` for the rules and `docs/ai-sdlc/` for the kit.
