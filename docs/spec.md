# Spec: JSC Tower Defense

This file is the short version of the spec. The detail is in the [area files](#area-files) in `docs/specs/`. Together they describe JSC Tower Defense as it is today. The look is set by [Visual design](specs/visual-design.md). The stack is in `docs/TECH_STACK.md`.

## Problem

The product does not exist yet. The first change (`mvp`) set up the foundation for a browser-based retro pixel-art tower defense game: a clean, working, minimal Phaser project boilerplate — scenes, a minimal test environment, a typed game-state foundation, a basic visual identity, and the test setup. The second change (`battlefield`) turns the static test battlefield into a functional battlefield: a defined map with a continuous enemy path from a visible entrance to a visible exit, a basic enemy that moves along the path, and a Start Wave interaction that spawns a small test wave and watches it complete — so that towers, combat, and economy can be built in separate, verified changes on top of a working battlefield.

## What JSC Tower Defense is

A retro pixel-art tower defense game for the browser: mobile-first, landscape only, playable with touch and mouse. Players run it locally (`pnpm dev`) or from a production build; nothing loads from outside the machine. After the `battlefield` change it is a foundation with a working battlefield: a main menu that starts a map with a defined enemy path, a placeholder tower that does nothing yet, and a Start Wave button that sends a small test wave of basic enemies from the entrance to the exit.

**Sections:**

| Section                                 | What it's for                                                                                          |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| [Game](specs/game.md)                   | Scenes, flow, the battlefield, path, enemy, test wave, Start Wave, game state, HUD, pause, orientation |
| [Architecture](specs/architecture.md)   | File tree, parts, how they fit                                                                         |
| [Testing](specs/testing.md)             | Which tests exist and what they prove                                                                  |
| [Visual design](specs/visual-design.md) | Palette, pixel grid, typography, the design reference                                                  |

**Kinds of record:**

(None yet — no persisted data. Game state lives in memory and resets on reload.)

## Not yet

- Full tower combat (targeting, damage, projectiles); the placeholder tower does nothing
- Tower placement (the battlefield is kept suitable for it, G7)
- Wave progression beyond repeating the identical 5-enemy test wave (no scaling, variety, or difficulty)
- Multiple tower types, tower upgrades
- Multiple enemy types
- Player damage from escaped enemies and economy rewards (the HUD shows currency and health; nothing is earned, spent, or lost yet)
- Campaign progression, save systems
- Sound
- Full game menus (settings, game over, victory screens)
- E2E tests wired into `pnpm check` or CI (manual `pnpm test:e2e` only, per the mvp intent)

## Terms

| Term              | Meaning                                                                                                                                                  |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Battlefield       | The GameScene world: ground, enemy path with entrance and exit, placeholder tower, the HUD                                                               |
| HUD               | The in-game display of health, currency, wave number, the Start Wave button, and the pause button                                                        |
| Game state        | The single in-memory source of truth: player health, currency, wave, status, pause, and the wave fields (active enemies, wave active, to spawn, escaped) |
| Path              | The defined route enemies follow, an ordered list of world-space waypoints in `data/path.ts`, rendered as a band from entrance to exit                   |
| Entrance / Exit   | The marked start and end of the path, at the left and right edges of the battlefield                                                                     |
| Enemy             | The basic moving placeholder entity: a sprite, a health bar, and progress along the path                                                                 |
| Test wave         | The 5-enemy wave started by the Start Wave button, at a fixed spawn interval                                                                             |
| Start Wave button | The HUD button that starts a wave; disabled while one is active                                                                                          |
| Placeholder       | A simple shape standing in for a real tower or enemy sprite                                                                                              |
| Rotate prompt     | The full-screen overlay shown in portrait viewports asking the player to rotate the device                                                               |
| Design resolution | The fixed internal canvas size (960×540) the game renders into before scaling to the viewport                                                            |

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

Mockup **2 — "Meander"**, in `docs/mockups/chosen-design.html` (screenshot `chosen-design-battlefield.png`). Chosen over the alternates (`mockup-1-classic-s.html`, `mockup-3-central-zigzag.html`) because it uses the whole field: a four-turn serpentine, the longest path, and natural pockets of ground between the bands for future tower placement. Chosen path centerline in world coordinates (design resolution; the band is 48px wide, ±24 from the centerline): (0,140) → (820,140) → (820,260) → (140,260) → (140,380) → (960,380). Entrance: dark notch at the left edge. Exit: a base square (tower token) at the end of the path at the right edge.
