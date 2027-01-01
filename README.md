# JSC Tower Defense

A retro pixel-art tower defense game for the browser: mobile-first, landscape only,
playable with touch and mouse. Everything — including the pixel font — is bundled, so
nothing loads from outside the machine.

The current state: a main menu that starts a live test battlefield — a meandering
path from a marked entrance to a marked exit, a basic enemy with a health bar —
with a HUD (health, currency, wave, pause), a Start Wave button that runs a
five-enemy test wave, and tower placement: tap the Basic Tower card in the
bottom-left dock, place it on valid terrain with a live valid/invalid ghost
preview, cancel, or select a placed tower to see its stats and range circle.
Combat is live: placed towers target in-range enemies and fire homing
projectiles that defeat them (hit flash, spark, defeat burst), and the wave
completes on defeats as well as escapes — the defeated count rides the
`data-defeated-enemies` seam. The economy is the starting 100, which buys
exactly two Basic Towers. See `docs/STATUS.md` for the state of things and
`docs/spec.md` for what the product is.

## Prerequisites

- Node 26
- pnpm (`npm install -g pnpm`)
- gitleaks (a copy ships in `bin/`, so nothing else to install)

## Commands

| Command           | What                                                                                                             |
| ----------------- | ---------------------------------------------------------------------------------------------------------------- |
| `pnpm install`    | Install dependencies (once, and in each new worktree)                                                            |
| `pnpm dev`        | Dev server at http://localhost:5173                                                                              |
| `pnpm build`      | Production build into `dist/`                                                                                    |
| `pnpm test`       | Unit tests only (Vitest, Node)                                                                                   |
| `pnpm check:fast` | Secrets, format, lint, types, unit tests — no e2e                                                                |
| `pnpm check`      | Everything, before calling work finished                                                                         |
| `pnpm test:e2e`   | Playwright e2e (smoke + battlefield + placement + combat + waves + upgrades) — also the e2e step of `pnpm check` |
| `pnpm format`     | Fix formatting                                                                                                   |

`pnpm test:e2e` starts the dev server itself (`playwright.config.ts`) and is the
e2e step of `pnpm check` (full mode). Playwright and the headless Chromium
builds are preinstalled in this container at `/ms-playwright` — never install
them; run the tests through the bridge documented in `docs/STATUS.md` (Harness)
— `pnpm check` sets the bridge env var itself here. If a browser can't be
found, don't install: compare the installed Playwright version with the builds
in `/ms-playwright`, and report if that doesn't resolve it.

## Project structure

```text
index.html                  # the page: #app container + the game script
src/
  main.ts                   # entry: game creation, GameStateManager, rotate prompt, test seam
  styles/main.css           # page layout, font import, rotate-prompt styles
  game/
    config/game.config.ts   # Phaser config (960×540, FIT, pixel art, scenes)
    data/                   # path waypoints + blocked areas, enemy, wave and tower config (pure data)
    scenes/                 # BootScene → PreloadScene → MainMenuScene → GameScene
    entities/               # Enemy, Tower and Projectile (rendering entities)
    systems/                # WaveSpawner, PlacementSystem, TargetingSystem, CombatSystem (no Phaser)
    ui/HUD.ts               # top bar: health, currency, wave, Start Wave, pause
    ui/TowerSelectionPanel.ts  # the dock: tower card, ghost preview, Cancel, tower info
    managers/GameStateManager.ts  # the single source of truth for game state
    events/GameEvents.ts    # typed event names and payloads
    utils/constants.ts      # design size + palette tokens
    utils/color.ts          # hex → numeric color for Phaser shapes
    utils/path.ts           # path math + band outline (no Phaser)
tests/
  unit/                     # Vitest unit tests (Node, no DOM)
  unit/placement.test.ts    # the Basic Tower config + the placement validity rules
  e2e/smoke.spec.ts         # Playwright smoke test
  e2e/battlefield.spec.ts   # the wave runs end to end
  e2e/placement.spec.ts     # enter, place, invalid tap, cancel
  e2e/combat.spec.ts        # two towers defeat the whole wave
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
