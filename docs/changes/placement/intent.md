# Intent: Tower Placement

## Problem

The battlefield works, but the player can do nothing to defend it: enemies walk the path to the exit and leave, and the single static placeholder tower is decoration. The core interaction of a tower defense game is choosing where to put towers; today that is missing entirely, and the combat phase has nothing to build against.

## Proposed outcome

On the battlefield screen the player can select a tower, preview its position, place it on valid terrain, and inspect what is already placed:

- **Tower selection panel** — a panel on the battlefield screen showing the one tower type available, the Basic Tower: icon (placeholder graphic), name, purchase cost, short description, and availability state.
- **Placement mode** — selecting the Basic Tower enters placement mode. A ghost preview of the tower follows the pointer or touch, snapped to the 16px pixel grid, and clearly shows two states, valid and invalid, distinguishable without relying on color alone (a different outline or symbol as well). The ghost is never a real tower and never blocks input to the battlefield.
- **Placement validation** — a position is invalid when it is outside the playable battlefield, overlaps the enemy path, overlaps an already placed tower, or falls in a map area explicitly marked as blocked (the current map marks none, but the validation respects the data). Path overlap is measured against the static path definition, never against where enemies currently are. The check uses the tower's full footprint, not just its center point.
- **Placing a tower** — tapping or clicking a valid spot creates a real tower there (placeholder sprite, visually distinguishable from the terrain), ends placement mode, and the ghost disappears. Tapping an invalid spot creates nothing, keeps placement mode active, and gives clear feedback. Placement is cancelled by Escape on desktop and by a visible Cancel button on mobile; re-selecting the tower in the panel also exits without creating. Placement is possible at any time while playing, including mid-wave.
- **Selecting a placed tower** — tapping an already placed tower highlights it and shows a simple information panel: its name, level (always 1 for now), and its configured damage, range, and attack speed. The panel is informational only. While a tower is selected, its attack range is shown as a circle around it in world coordinates, visible only for the selected tower. Tapping empty terrain dismisses the selection; tapping another tower switches it.
- **Tower data** — one data-driven tower configuration for the Basic Tower: unique id, display name, purchase cost, base damage, attack range, attack speed, description. The values exist as data for the panel and the range circle; nothing uses them for combat yet. The configuration is shaped so more tower types can be added later without rewriting placement.
- **Game state** — the single source of truth tracks the placed towers, the currently selected tower type, the currently selected placed tower, and whether placement mode is active, exposed through the existing typed event conventions.

On a fresh run the panel shows the Basic Tower ready to select, and the battlefield otherwise looks exactly as before.

## Constraints

- The technology in `docs/TECH_STACK.md`: Phaser 4 (its APIs and conventions only, no Phaser 3 patterns), TypeScript, Vite. Extend the existing architecture — data modules for balance values, typed events, scenes that only orchestrate, one source of truth — rather than rebuilding it.
- Currency is not deducted in this change: placement is always available and the cost is display data only. No economy rules are introduced; they arrive with the combat phase.
- Placement validation is independent of the UI and of enemy positions: path overlap comes from the static path definition (the waypoints and the 48px band).
- Free placement with 16px grid snapping; overlap is judged by the tower's footprint, not its center.
- Valid and invalid placement feedback is never communicated by color alone.
- A pointer that lands on UI never places a tower underneath it (the rule G35 already binds the battlefield).
- Works with touch and mouse, in landscape viewports, and when the canvas is scaled or resized; screen-to-world coordinate conversion is exact at the 960×540 design resolution.
- All visuals stay within the palette and conventions of `docs/ART_BIBLE.md`; the placeholder tower is recognizable at phone sizes, but the art is placeholder quality — correct interaction and placement behavior are the priority.
- The range circle is drawn when the selection changes, not redrawn every frame.
- Every unit test, old and new, runs in under 15 seconds on this computer, because CI runs on a much slower machine.
- No new dependencies unless the plan makes the case for one.
- All Phase 1 and Phase 2 behavior — main menu, battlefield, path, enemy movement, spawning, Start Wave, pause, orientation — is preserved.

## Not in this change

- Tower combat: attacking, enemy targeting, projectiles, damage.
- Tower upgrades, selling, or any change to a tower after it is placed.
- Multiple tower types (the data model is shaped for them, but only the Basic Tower exists).
- Economy: currency deduction, rewards, or any effect of placement on currency or health.
- Tower animations and sound.
- Wave progression beyond the existing 5-enemy test wave.
- Game over, victory, or settings screens; save systems.

## Success criteria

1. `pnpm check` passes.
2. Selecting the Basic Tower in the panel enters placement mode, and the ghost preview follows the pointer or touch, snapped to the 16px grid.
3. Tapping a valid location creates exactly one tower there, ends placement mode, and the ghost disappears; tapping an invalid location — the path, another tower, or off the battlefield — creates no tower, keeps placement mode active, and shows visible invalid feedback.
4. Placement can be cancelled with Escape on desktop and with a visible Cancel button on mobile, without a tower being created; a tap on the selection panel or the HUD never places a tower underneath it.
5. Tapping a placed tower highlights it, shows its name, level, damage, range, and attack speed, and shows its range circle; tapping empty terrain dismisses it and tapping another tower switches the selection.
6. Placement works at any time while playing, including mid-wave, with both touch and mouse, in scaled landscape viewports, and still works correctly after the viewport is resized.
7. Currency stays at its initial 100 after any number of placements, and the HUD, Start Wave, pause, and enemy movement and spawning behave exactly as before.
8. On a fresh run, the tower panel shows the Basic Tower with its icon, name, cost, and description, and the battlefield is otherwise unchanged.
9. Someone has used it end to end in a real browser, the way a user would, with every action tried, each screen looked at, and no errors in the console. Passing tests is necessary, but it isn't enough.

## Open questions

- The Basic Tower's exact stat values (cost, damage, range, attack speed) and the selection panel's on-screen layout — for the design stage.
