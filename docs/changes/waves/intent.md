# Phase 5: Wave System and Economy

Implement Phase 5 of the mobile-first retro pixel-art tower defense game.

## Project constraints

- Use the existing Phaser 4 + TypeScript + Vite project.
- Preserve the current architecture, naming conventions, coding style, and existing gameplay.
- Use the installed Phaser 4 APIs. Verify exact APIs with Context7 and the official Phaser documentation when needed. Do not assume Phaser 3 APIs.
- Keep gameplay logic modular, testable, and data-driven.
- Use Vitest for unit and integration tests and Playwright for browser-level tests where appropriate.
- Do not introduce external services, AI image-generation services, or unnecessary dependencies.
- Keep the game playable in mobile browsers with touch input and responsive layouts.

## First: inspect the existing implementation

Before changing code:

1. Inspect the project structure and existing `AGENTS.md` and relevant OpenCode skills.
2. Inspect the current game state, enemy, tower, combat, projectile, map, and UI implementations.
3. Identify how enemies currently spawn, move, take damage, get defeated, and escape.
4. Identify how towers are placed and whether placement currently has a cost.
5. Identify the existing currency, lives, wave, and game-over state, if any.
6. Identify existing events and state-management patterns.

Write a short implementation plan based on the actual codebase.

Do not duplicate existing systems or introduce parallel sources of truth. Extend the existing architecture.

## 1. Wave system

Implement a data-driven wave system.

Each wave should define:

- Wave number.
- Enemy groups and enemy types.
- Number of enemies per group.
- Spawn interval.
- Delay between groups, if needed.
- Optional difficulty modifiers.
- Starting delay before the first enemy spawns.

Create wave definitions in a dedicated configuration/data module rather than hardcoding wave logic into a scene.

Implement a `WaveManager` or equivalent system responsible for:

- Starting a wave.
- Tracking the current wave.
- Spawning enemies according to the wave definition.
- Tracking how many enemies remain to spawn.
- Tracking active enemies.
- Detecting when a wave is fully completed.
- Emitting clear lifecycle events.

Important distinctions:

- A wave is not complete merely because all enemies have spawned.
- A wave is complete only when all enemies belonging to it have been resolved: defeated or escaped.
- Enemies from a previous wave must not be counted toward a later wave.
- Prevent accidental duplicate wave starts.
- Clean up timers and pending spawn operations when the game ends or the scene is shut down.

Use the existing enemy spawning and enemy factory systems wherever possible.

## 2. Enemy defeat rewards

When an enemy is defeated:

- Award currency according to that enemy type's configured reward.
- Ensure the reward is granted exactly once.
- Update the displayed currency immediately.
- Notify the economy system through the existing architecture.

When an enemy escapes:

- Do not award a defeat reward.
- Deduct the appropriate number of player lives.
- Ensure the escape is processed exactly once.
- Update the displayed lives immediately.

Keep defeat and escape as distinct outcomes. Do not award currency for escaped enemies.

Enemy rewards should be data-driven and configurable per enemy type.

## 3. Economy system

Implement or extend a centralized economy system.

It should own the player's currency and expose clear methods for:

- Getting the current balance.
- Adding currency.
- Checking whether the player can afford a purchase.
- Spending currency safely.

Requirements:

- Prevent currency from becoming negative.
- Reject invalid or negative transaction amounts.
- Make purchases atomic: validate affordability and deduct currency exactly once.
- Emit appropriate events when the balance changes.
- Avoid direct currency modifications scattered throughout scenes or UI code.
- Keep the starting currency configurable.

If an economy system already exists, extend it rather than creating a second one.

## 4. Tower placement cost

Integrate the economy with the existing tower placement system.

Each tower type should have a configurable purchase cost.

When placing a tower:

1. Validate the placement location using the existing placement rules.
2. Check whether the player can afford the tower.
3. If the location is invalid, do not deduct currency.
4. If the player cannot afford the tower, do not place it or deduct currency.
5. If both checks pass, deduct the cost exactly once and create the tower.
6. Ensure cancellation of placement does not deduct currency.

The transaction must not allow currency to be deducted if tower creation fails. Structure the placement flow so validation happens before the purchase is committed, and handle creation failures safely.

If the existing placement system already implements some of these rules, preserve and complete that implementation rather than duplicating it.

The tower selection UI should:

- Display each tower's cost.
- Clearly distinguish affordable and unaffordable towers.
- Update immediately when currency changes.
- Provide understandable feedback when the player cannot afford a tower.

## 5. Wave lifecycle and player controls

Implement the wave controls and state transitions.

Expected behavior:

- The player can start the first wave.
- The player cannot start another wave while one is active.
- The next wave becomes available only after the current wave is fully completed.
- The player can see the current wave number.
- The player can see whether a wave is active, spawning, or completed.
- After a wave completes, provide a clear way to start the next wave.
- Prevent wave progression after game over.

Add a short configurable inter-wave delay if it fits the existing game design. Do not automatically start the next wave unless that behavior is already part of the design.

Handle the final configured wave gracefully. If there is no next wave, transition to a victory state rather than attempting to spawn an undefined wave.

## 6. Lives and game-over behavior

Connect enemy escapes to the existing player lives system.

Requirements:

- Lives are configurable.
- Each escaped enemy reduces lives by the configured amount.
- Lives cannot become negative.
- The game transitions to game over when lives reach zero.
- Stop pending enemy spawns and prevent new waves after game over.
- Prevent further gameplay actions that should no longer be available.
- Clean up active timers and other pending operations appropriately.

Do not confuse wave completion with game over. A wave may complete while the player still has lives remaining.

## 7. HUD and feedback

Extend the existing UI rather than replacing it.

Display:

- Current currency.
- Current lives.
- Current wave number.
- Wave status.
- A contextual Start Wave / Next Wave button when appropriate.

Add lightweight feedback for:

- Currency gained after defeating an enemy.
- Currency spent when placing a tower.
- Insufficient currency.
- Lives lost when an enemy escapes.
- Wave completion.
- Victory and game over.

Keep feedback readable on small mobile screens.

Preserve the existing pixel-art visual style and avoid cluttering the play area.

## 8. Configuration and balancing

Keep gameplay values configurable in dedicated data/configuration modules.

At minimum, make these values easy to adjust:

- Starting currency.
- Starting lives.
- Tower costs.
- Enemy defeat rewards.
- Enemy escape damage to lives.
- Wave compositions.
- Enemy spawn intervals.
- Inter-wave delay.

Provide several progressively harder example waves using the enemy types that already exist.

Do not invent new enemy types unless the existing implementation genuinely requires one to demonstrate the system.

## 9. Events and architecture

Integrate with the existing event system.

Use clear, typed events or equivalent existing patterns for important changes, such as:

- Wave started.
- Enemy spawned.
- Enemy defeated.
- Enemy escaped.
- Currency changed.
- Lives changed.
- Wave completed.
- Game over.
- Victory.

Avoid tight coupling between the wave manager, economy, enemy entities, tower placement, and UI.

Make sure event listeners are registered and removed according to the existing lifecycle conventions. Prevent duplicate listeners when scenes restart.

## 10. Tests

Add or update tests using Vitest.

Cover at least:

### Wave system

- Starting a wave spawns the correct enemy groups.
- Spawn intervals are respected.
- A wave does not complete while enemies remain active.
- A wave completes when all its enemies are resolved.
- Duplicate wave starts are rejected.
- The next wave cannot start prematurely.
- The final wave transitions to victory.

### Economy

- Starting balance is correct.
- Adding currency updates the balance.
- Spending currency succeeds when affordable.
- Spending currency fails when unaffordable.
- Currency never becomes negative.
- Invalid transaction amounts are rejected.

### Enemy outcomes

- Defeating an enemy awards the configured reward.
- Escaping an enemy does not award currency.
- Enemy rewards are granted exactly once.
- Each escape reduces lives exactly once.
- Lives cannot become negative.

### Tower placement

- Affordable valid placement deducts the correct cost.
- Unaffordable placement does not create a tower.
- Invalid placement does not deduct currency.
- Cancelling placement does not deduct currency.
- Failed tower creation does not leave the player charged.
- A successful placement cannot charge twice.

### Game lifecycle

- Game over stops future wave spawning.
- Game over prevents starting another wave.
- Timers and event listeners are cleaned up appropriately.

Use deterministic tests and fake timers where appropriate. Avoid relying on real-time waits.

Add or update Playwright tests for the important browser-facing flow:

1. Load the game.
2. Start a wave.
3. Observe enemies entering and moving along the path.
4. Observe currency changing when an enemy is defeated.
5. Place a tower and verify the cost is deducted.
6. Verify lives decrease when an enemy escapes.
7. Verify the next wave becomes available after completion.

Adapt the test flow to the actual game UI and available test hooks.

## 11. Validation

After implementation:

- Run the existing test suite.
- Run the new Vitest tests.
- Run the relevant Playwright tests.
- Run TypeScript type checking.
- Run the production build.
- Fix regressions introduced by this phase.

Do not silently skip failing tests. Report any pre-existing failures separately from failures caused by this implementation.

## 12. Scope boundaries

Do not implement the following unless they already exist and are necessary for integration:

- Tower upgrades.
- Tower selling or refunds.
- Multiple maps.
- Save/load progression.
- Persistent player accounts.
- Complex difficulty-selection menus.
- New tower or enemy archetypes.
- Audio systems or large visual effects.

Keep this phase focused on completing the wave and economy loop.

## Completion criteria

Phase 5 is complete when:

- Waves spawn their configured enemies correctly.
- Enemies can be defeated or escape.
- Defeated enemies award currency exactly once.
- Escaped enemies reduce lives exactly once.
- Towers have costs and successful placement deducts currency exactly once.
- Invalid, unaffordable, or cancelled placements do not deduct currency.
- Wave completion is detected correctly.
- The player can start subsequent waves.
- Game over and victory states work correctly.
- HUD values remain synchronized with game state.
- Tests, type checking, and production build pass.

At the end, provide:

1. A concise summary of implemented features.
2. Files created or modified.
3. Tests added and their results.
4. Type-check and build results.
5. Any known limitations or deferred work.
6. Any architectural decisions that should be considered before Phase 6.

Do not begin Phase 6 as part of this task.
