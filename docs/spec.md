# Spec: JSC Tower Defense

This file is the short version of the spec. The detail is in the [area files](#area-files) in `docs/specs/`. Together they describe JSC Tower Defense as it is today. The look is set by [Visual design](specs/visual-design.md). The stack is in `docs/TECH_STACK.md`.

## Problem

The product does not exist yet. The first change (`mvp`) set up the foundation for a browser-based retro pixel-art tower defense game: a clean, working, minimal Phaser project boilerplate — scenes, a minimal test environment, a typed game-state foundation, a basic visual identity, and the test setup. The second change (`battlefield`) turns the static test battlefield into a functional battlefield: a defined map with a continuous enemy path from a visible entrance to a visible exit, a basic enemy that moves along the path, and a Start Wave interaction that spawns a small test wave and watches it complete — so that towers, combat, and economy can be built in separate, verified changes on top of a working battlefield. The third change (`placement`) adds the first tower-defense interaction: the player selects a tower type, previews it on the battlefield, and places it on valid terrain. The fourth change (`purchase`) makes placement a real purchase: the tower's cost is deducted from the player's currency exactly once, atomically with the tower's creation, the tower card shows an unaffordable state — dimmed with a padlock — while the player cannot pay for it, and with the starting currency of 100 the player can buy exactly two Basic Towers (cost 50).

## What JSC Tower Defense is

A retro pixel-art tower defense game for the browser: mobile-first, landscape only, playable with touch and mouse. Players run it locally (`pnpm dev`) or from a production build; nothing loads from outside the machine. After the `purchase` change it is a foundation with a working battlefield, tower placement and the economy's first rule: a main menu that starts a map with a defined enemy path, a tower selection panel offering the Basic Tower, placement with a valid/invalid ghost preview that costs the tower's price (50) from the player's currency (100) — exactly two can be bought — an unaffordable card state (dimmed, padlock) once the currency runs out, a selectable placed tower with an information panel and range circle, and a Start Wave button that sends a small test wave of basic enemies from the entrance to the exit.

**Sections:**

| Section                                 | What it's for                                                                                                                        |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| [Game](specs/game.md)                   | Scenes, flow, the battlefield, path, enemy, test wave, Start Wave, tower placement and purchase, game state, HUD, pause, orientation |
| [Architecture](specs/architecture.md)   | File tree, parts, how they fit                                                                                                       |
| [Testing](specs/testing.md)             | Which tests exist and what they prove                                                                                                |
| [Visual design](specs/visual-design.md) | Palette, pixel grid, typography, the design reference                                                                                |

**Kinds of record:**

(None yet — no persisted data. Game state lives in memory and resets on reload.)

## Not yet

- Full tower combat (targeting, damage, projectiles); the placed towers do nothing yet
- Tower upgrades and selling — money never comes back once spent (the tower's information panel is informational only)
- Wave progression beyond repeating the identical 5-enemy test wave (no scaling, variety, or difficulty)
- Multiple tower types (the data model is shaped for them; only the Basic Tower exists)
- Multiple enemy types
- Player damage from escaped enemies, and earning currency: the currency only decreases in this change — no bounties, wave bonuses, or refunds (G44–G48)
- Campaign progression, save systems
- Sound
- Full game menus (settings, game over, victory screens)
- E2E tests wired into `pnpm check` or CI (manual `pnpm test:e2e` only, per the mvp intent)

## Terms

| Term                    | Meaning                                                                                                                                                                                     |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Battlefield             | The GameScene world: ground, enemy path with entrance and exit, placed towers, the HUD, the tower selection panel                                                                           |
| HUD                     | The in-game display of health, currency, wave number, the Start Wave button, and the pause button                                                                                           |
| Game state              | The single in-memory source of truth: player health, currency, wave, status, pause, the wave fields (G11), and the placement fields (G43)                                                   |
| Path                    | The defined route enemies follow, an ordered list of world-space waypoints in `data/path.ts`, rendered as a band from entrance to exit                                                      |
| Entrance / Exit         | The marked start and end of the path, at the left and right edges of the battlefield                                                                                                        |
| Enemy                   | The basic moving placeholder entity: a sprite, a health bar, and progress along the path                                                                                                    |
| Test wave               | The 5-enemy wave started by the Start Wave button, at a fixed spawn interval                                                                                                                |
| Start Wave button       | The HUD button that starts a wave; disabled while one is active                                                                                                                             |
| Placeholder             | A simple shape standing in for a real tower or enemy sprite                                                                                                                                 |
| Rotate prompt           | The full-screen overlay shown in portrait viewports asking the player to rotate the device                                                                                                  |
| Design resolution       | The fixed internal canvas size (960×540) the game renders into before scaling to the viewport                                                                                               |
| Basic Tower             | The only tower type for now: a data-driven configuration (cost, damage, range, attack speed, description) rendered as a placeholder square; its cost is enforced by the purchase (G36, G44) |
| Tower                   | A placed tower: its configuration reference, world position, level (1), visual, and selection state (G37)                                                                                   |
| Tower purchase          | Placing a tower on valid terrain: the cost is deducted from the player's currency exactly once, atomically with the tower's creation (G44, G46)                                             |
| Tower selection panel   | The battlefield UI listing the available tower types with icon, name, cost, and description; selecting one enters placement mode if affordable (G38, G45)                                   |
| Unaffordable card state | The tower card's unavailable appearance — dimmed contents with a padlock glyph — while the player's currency is below the tower's cost (G48)                                                |
| Placement mode          | The state where a ghost preview follows the pointer and a tap on valid terrain places a tower (G39)                                                                                         |
| Placement preview       | The ghost of the tower being placed: shows the valid and invalid states, is never a real tower, never blocks input (G39)                                                                    |
| Placement validation    | The rules that make a position valid or invalid: inside the field, off the path, off other towers, off blocked areas, footprint-based (G40)                                                 |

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

Mockup **2 — "Meander"**, in `docs/mockups/battlefield/chosen-design.html` (screenshot `chosen-design-battlefield.png`). Chosen over a classic S-path and a central zigzag because it uses the whole field: a four-turn serpentine, the longest path, and natural pockets of ground between the bands for future tower placement. Chosen path centerline in world coordinates (design resolution; the band is 48px wide, ±24 from the centerline): (0,140) → (820,140) → (820,260) → (140,260) → (140,380) → (960,380). Entrance: dark notch at the left edge. Exit: a base square (tower token) at the end of the path at the right edge.

Mockup **1 — "Dock"** for the tower panel, in `docs/mockups/placement/chosen-design.html` (screenshot `chosen-design-placement.png`). The tower selection panel is a horizontal dock at the bottom-left of the battlefield: one card (tower icon, name, cost, short description) with a Cancel button beside it; while placing, the card's border switches from `ink` to `accent`. Chosen over a right side panel and a HUD slot because it leaves the whole field open, is thumb-reachable on mobile, and keeps the HUD clean. While a placed tower is selected, the same dock surface switches from the tower card to the tower's information display (G42).

Mockup **1 — "Padlock"** for the unaffordable tower card, in `docs/mockups/purchase/chosen-design.html` (screenshot `chosen-design-purchase.png`). Chosen over a struck cost with a "Not enough currency" line and a hatched disabled card because a padlock is the unambiguous game convention for "can't afford" and the glyph (shape) plus the 50% dimming (tone) carry the state together — never color alone (V3, G48). Refined on choice: the owner found the first padlock under-visible — its `ink` shackle did not contrast with the `ui-bg` card — so the glyph was enlarged and the shackle redrawn in `ui-text` with an `ink` outline on each side (G48).
