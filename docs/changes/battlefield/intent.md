# Phase 2: Battlefield Map and Enemy Movement

Implement the second development phase of the tower defense game.

The existing project foundation is complete:

- The application loads in the browser.
- The main menu displays a Start button.
- Clicking Start transitions to the gameplay scene.
- The gameplay scene currently contains basic placeholders.
- The project uses Phaser 4, TypeScript, and Vite.

Your task is to turn the empty gameplay scene into a functional battlefield with a predefined enemy path and basic enemy movement.

## 1. Before Starting

Inspect the existing project before making changes.

- Read `AGENTS.md`.
- Read the relevant skills in `.opencode/skills/`.
- Inspect the current scene implementation.
- Inspect the existing game state and configuration.
- Check the installed Phaser version and use its correct APIs.
- Preserve working functionality from Phase 1.

Do not rebuild or restructure the entire project.

Follow:

- `game-architecture`
- `phaser-typescript`
- `tower-defense-design`
- `pixel-art-svg`
- `game-ui-ux`
- `game-testing`
- `code-review`

## 2. Battlefield Map

Create the first actual tower defense map.

Requirements:

- Use a top-down 2D perspective.
- Create a visually clear battlefield.
- Include terrain surrounding the path.
- Create one continuous enemy path from a visible entrance to an exit.
- Make the path easy to distinguish from the surrounding terrain.
- Keep the map suitable for future tower placement.
- Ensure the path is visible at mobile screen sizes.

For now, create the map using Phaser Graphics or code-generated SVG assets.

Do not use external image-generation services.

Keep map rendering separate from enemy movement logic.

## 3. Path Definition

Create a reusable, data-driven path definition.

Represent the path as an ordered collection of world-space points.

For example:

- Entrance.
- First turn.
- Second turn.
- Third turn.
- Exit.

Requirements:

- Enemy movement must follow the path in the correct order.
- Path data must not be hardcoded inside the Enemy class.
- Path points must be easy to modify when designing future maps.
- Provide a way to determine the path's total length.
- Provide a way to calculate a position along the path.

Avoid unnecessary pathfinding algorithms. A predefined waypoint path is sufficient for this phase.

## 4. Enemy Entity

Implement a basic Enemy entity.

It should have:

- Position.
- Health.
- Maximum health.
- Movement speed.
- Current path progress.
- Current path segment.
- Alive or defeated state.

For visual representation, use a simple retro-style placeholder sprite made with Phaser Graphics or SVG.

Add a health bar above the enemy.

Keep enemy configuration data separate from its behavior.

## 5. Enemy Movement System

Implement movement along the predefined path.

Requirements:

- Enemies move smoothly between waypoints.
- Movement is frame-rate independent.
- Use Phaser's delta time correctly.
- Enemies turn naturally when reaching waypoints.
- Enemies stop moving after reaching the exit.
- Enemies are removed or marked as completed appropriately.
- Movement must not depend on a fixed frame rate.

Avoid creating a complicated movement engine.

Keep movement logic separate from scene rendering wherever practical.

## 6. Enemy Spawning

Create a basic enemy spawning system.

Requirements:

- Support spawning multiple enemies.
- Use a configurable spawn interval.
- Prevent enemies from spawning all at once.
- Keep a collection of active enemies.
- Ensure each enemy follows the same path.
- Clean up enemies when they reach the exit.

For this phase, use one basic enemy type and a small test wave.

Do not implement multiple enemy classes or advanced wave progression.

## 7. Start Wave Interaction

Add a visible Start Wave button to the gameplay UI.

When pressed:

1. Start a test wave.
2. Spawn a small group of enemies.
3. Spawn enemies at the configured interval.
4. Disable or otherwise prevent duplicate wave starts while spawning is in progress.
5. Re-enable the button when the test wave is complete.

Make the interaction work with both touch and mouse input.

Show a simple visual indication when a wave is active.

Do not allow UI interactions to trigger battlefield interactions underneath them.

## 8. Game State Integration

Integrate the new functionality with the existing game state.

At minimum:

- Track active enemies.
- Track whether a test wave is active.
- Track the number of enemies remaining to spawn.
- Track enemies that have reached the exit.

Keep a single source of truth.

Do not introduce a complex state-management framework.

Do not implement player damage or economy rewards yet. Those belong to a later phase.

## 9. Visual Feedback

Add basic feedback:

- Enemy entrance is visually recognizable.
- Enemies are visible against the terrain.
- Enemy movement is easy to follow.
- Health bars update correctly if enemy health changes.
- The exit is visually distinguishable.
- The Start Wave button has normal, pressed, and disabled states.

Maintain the retro pixel-art direction.

Do not spend time polishing artwork yet.

## 10. Mobile Compatibility

Verify:

- The map fits the available viewport.
- The path remains visible on narrow portrait screens.
- The enemy is large enough to identify.
- The Start Wave button is easy to tap.
- Resizing does not break the map or enemy positions.
- The game does not scroll unexpectedly during interaction.

Keep world coordinates and UI coordinates properly separated.

## 11. Testing

Add tests for important behavior.

At minimum, verify:

- Path length calculation.
- Position calculation along the path.
- Enemy movement between waypoints.
- Enemy arrival at the exit.
- Spawn interval behavior.
- Wave completion detection.
- Duplicate wave starts are prevented.

Use deterministic tests where possible.

Run relevant unit tests, TypeScript checks, and the production build.

Use Playwright to verify:

- The game scene loads.
- The Start Wave button is visible.
- Clicking it starts a wave.
- Enemies appear and move.
- The wave eventually completes.

Do not claim tests passed unless they actually ran successfully.

## 12. Scope Restrictions

Do NOT implement:

- Tower placement.
- Tower combat.
- Projectiles.
- Enemy damage from towers.
- Tower upgrades.
- Multiple enemy types.
- Multiple maps.
- Complex wave progression.
- Player health reduction.
- Economy rewards.
- Save systems.

These will be implemented in later phases.

Keep this phase focused on the battlefield, path, enemy movement, and test wave interaction.

## 13. Final Review

Before finishing:

- Review all changes using `code-review`.
- Remove temporary debugging code.
- Check for duplicate timers or event listeners.
- Check enemy cleanup.
- Check that Phase 1 still works.
- Fix issues introduced by this phase.

Report:

1. Files created or modified.
2. How the path is defined.
3. How enemy movement works.
4. How to start a test wave.
5. Tests executed and their actual results.
6. Known limitations.
7. Recommended next phase.

The result should be a functional battlefield where the player can start a test wave and watch enemies follow a predefined path.
