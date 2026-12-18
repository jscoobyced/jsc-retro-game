# Spec: JSC Tower Defense

This file is the short version of the spec. The detail is in the [area files](#area-files) in `docs/specs/`. Together they describe JSC Tower Defense as it is today. The look is set by [Visual design](specs/visual-design.md). The stack is in `docs/TECH_STACK.md`.

## Problem

The product does not exist yet. The first change (`mvp`) sets up the foundation for a browser-based retro pixel-art tower defense game: a clean, working, minimal Phaser project boilerplate — scenes, a minimal playable test environment, a typed game-state foundation, a basic visual identity, and the test setup — so that gameplay features (towers, enemies, waves, economy) can be built in separate, verified changes.

## What JSC Tower Defense is

A retro pixel-art tower defense game for the browser: mobile-first, landscape only, playable with touch and mouse. Players run it locally (`pnpm dev`) or from a production build; nothing loads from outside the machine. After the `mvp` change it is a foundation: a main menu that starts a minimal test battlefield with a placeholder tower, a placeholder enemy, and a basic HUD — no gameplay rules yet.

**Sections:**

| Section                                 | What it's for                                                           |
| --------------------------------------- | ----------------------------------------------------------------------- |
| [Game](specs/game.md)                   | Scenes, flow, the test battlefield, game state, HUD, pause, orientation |
| [Architecture](specs/architecture.md)   | File tree, parts, how they fit                                          |
| [Testing](specs/testing.md)             | Which tests exist and what they prove                                   |
| [Visual design](specs/visual-design.md) | Palette, pixel grid, typography, the design reference                   |

**Kinds of record:**

(None yet — no persisted data. Game state lives in memory and resets on reload.)

## Not yet

- Full tower combat (targeting, damage, projectiles)
- Enemy spawning systems and wave progression
- Multiple tower types, tower upgrades
- Multiple enemy types
- Economy balancing (the HUD shows currency; nothing is earned or spent yet)
- Campaign progression, save systems
- Sound
- Full game menus (settings, game over, victory screens)
- E2E tests wired into `pnpm check` or CI (manual `pnpm test:e2e` only, per the mvp intent)

## Terms

| Term              | Meaning                                                                                       |
| ----------------- | --------------------------------------------------------------------------------------------- |
| Battlefield       | The GameScene world: background, enemy path, placeholder tower, placeholder enemy             |
| HUD               | The in-game display of health, currency, wave number, and the pause button                    |
| Game state        | The single in-memory source of truth for player health, currency, wave, status, and pause     |
| Path              | The visible route the placeholder enemy sits on (static in the MVP)                           |
| Placeholder       | A simple Graphics shape standing in for a real tower or enemy                                 |
| Rotate prompt     | The full-screen overlay shown in portrait viewports asking the player to rotate the device    |
| Design resolution | The fixed internal canvas size (960×540) the game renders into before scaling to the viewport |

## Quality

- **Q1.** Every interactive element responds to both touch and mouse (Phaser pointer input); nothing essential is hover-only, and every label meets the contrast rules in Visual design.
- **Q2.** No console errors or uncaught exceptions on any screen, including after scene transitions and pause/resume.
- **Q3.** Nothing loads from outside the machine when running locally, fonts included; all assets are generated or bundled in the repo.
- **Q4.** Pixel-art rendering stays crisp: no unintended smoothing or blur on any screen at any supported viewport.
- **Q5.** The HUD and every UI element read the single source of truth for game state; no UI keeps its own copy of health, currency, or wave.

## Area files

| File                                             | Covers                                                         |
| ------------------------------------------------ | -------------------------------------------------------------- |
| [specs/architecture.md](specs/architecture.md)   | File tree, parts, how they fit                                 |
| [specs/testing.md](specs/testing.md)             | Which tests exist and what they prove                          |
| [specs/visual-design.md](specs/visual-design.md) | Palette, pixel grid, typography, the design reference          |
| [specs/game.md](specs/game.md)                   | Scenes, flow, test battlefield, game state, HUD, pause, orient |

## Chosen design

No mockup comparison this round: the MVP draws placeholder Graphics shapes only, so the visual direction is set directly in [Visual design](specs/visual-design.md) and in `docs/ART_BIBLE.md` (written during the build). Mockups are due when the first real screens or sprites are designed.
