---
# Phase 4: Tower Combat System

## Objective

Implement the first complete combat system for the retro pixel-art tower defense game.

By the end of this phase:
- Placed towers automatically detect enemies within range.
- Towers select targets according to a targeting mode.
- Towers attack at their configured attack speed.
- Towers fire projectiles toward their targets.
- Projectiles travel toward enemies and deal damage on impact.
- Enemies lose health and are defeated when their health reaches zero.
- Defeated enemies are removed from active gameplay.
- Combat remains stable with multiple towers and enemies.

The project uses Phaser 4 and TypeScript. All new code must follow Phaser 4 APIs and conventions.

---

## 1. Before Starting

Inspect the existing project before modifying anything.

- Read `AGENTS.md`.
- Read the relevant skills in `.opencode/skills/`.
- Inspect the existing Tower entity and placement system.
- Inspect the Enemy entity and movement system.
- Inspect the existing game state and event system.
- Inspect how enemies are stored and updated.
- Inspect how tower configurations are defined.
- Check the installed Phaser 4 version.
- Use Context7 and official Phaser 4 documentation when API behavior is uncertain.

Follow these skills:

- `game-architecture`
- `phaser-typescript`
- `tower-defense-design`
- `pixel-art-svg`
- `game-testing`
- `code-review`

Important:

- Use Phaser 4 exclusively.
- Do not introduce Phaser 3-specific APIs or patterns.
- Preserve all working functionality from Phases 1–3.
- Extend the existing architecture.
- Do not duplicate existing systems or game state.
- Do not rebuild working functionality unnecessarily.

---

## 2. Combat Architecture

Implement combat using focused, reusable systems.

Suggested responsibilities:

### CombatSystem

- Coordinate tower attacks.
- Manage attack cooldowns.
- Request target selection.
- Create projectiles.
- Handle projectile impacts and damage application.

### TargetingSystem

- Find enemies within tower range.
- Filter invalid targets.
- Select a target according to the tower's targeting mode.

### Projectile

- Represent an individual projectile.
- Track its target.
- Move toward its target.
- Detect impact.
- Trigger damage resolution.
- Handle destruction.

### DamageSystem

- Calculate and apply damage.
- Update enemy health.
- Detect enemy defeat.
- Emit appropriate game events.

Adapt these responsibilities to the existing project structure.

Avoid creating unnecessary managers or overly complicated abstractions.

Keep combat rules independent of rendering where practical.

---

## 3. Tower Combat Configuration

Extend the existing tower configuration.

The Basic Tower should support:

- `damage`
- `attackRange`
- `attacksPerSecond`
- `projectileSpeed`
- `targetingMode`

Use the existing project naming conventions if equivalent fields already exist.

Suggested initial balance values:

| Property           |                  Value |
| ------------------ | ---------------------: |
| Damage             |                     20 |
| Attack range       |        150 world units |
| Attacks per second |                      1 |
| Projectile speed   | 300 world units/second |
| Targeting mode     |                  First |

These values are initial placeholders for testing, not final balance decisions.

Keep combat configuration data-driven so future tower types can reuse the same systems.

Do not hardcode tower statistics inside CombatSystem.

---

## 4. Target Acquisition

Implement automatic enemy detection.

Requirements:

- Towers search for enemies within their configured attack range.
- Only alive and valid enemies can be targeted.
- Enemies outside the attack range must be ignored.
- Towers should not target enemies that have already been defeated or destroyed.
- Towers should update their target when the current target becomes invalid.
- Towers should stop attacking when no valid targets exist.

### Targeting modes

Implement at least these modes in the TargetingSystem:

**First**

- Target the enemy furthest along the path.

**Last**

- Target the enemy closest to the entrance.

**Strongest**

- Target the enemy with the highest current health.

**Weakest**

- Target the enemy with the lowest current health.

**Nearest**

- Target the enemy closest to the tower.

For this phase, the Basic Tower should use `First`.

Use existing enemy path-progress information when available. Do not infer path progress from screen coordinates.

If enemies have equal priority, use a deterministic tie-breaking rule.

Avoid unnecessary target recalculations every frame.

Target acquisition must remain correct when:

- A target dies.
- A target leaves the tower's range.
- A target reaches the exit.
- New enemies enter range.
- Multiple enemies are present.

---

## 5. Attack Timing

Implement attack cooldowns.

Requirements:

- Attack rate must follow the configured attacks per second.
- Towers must not fire faster than configured.
- Attack timing must be frame-rate independent.
- Towers should only attack when a valid target exists.
- A tower should not fire multiple projectiles accidentally during one update.
- Towers should resume attacking when a valid target becomes available.

Use delta time correctly.

Avoid tying attack timing to a specific frame rate.

If attack speed is expressed as attacks per second, derive the corresponding attack interval consistently.

Test cooldown behavior with deterministic simulated time.

---

## 6. Projectile System

Implement a reusable Projectile entity.

For the Basic Tower, use a simple visible projectile.

Requirements:

- Projectiles originate from the tower's firing position.
- Projectiles travel toward their target.
- Movement is frame-rate independent.
- Projectiles have a configurable movement speed.
- Projectiles are visually distinguishable from the battlefield.
- Projectiles are destroyed after impact.
- Projectiles are cleaned up if their target becomes invalid.
- Projectiles must not remain active indefinitely.

For the initial implementation, use direct homing projectiles.

The projectile should continuously adjust its movement toward its target's current position.

This allows it to hit moving enemies.

Use an appropriate collision or distance-based impact check.

Do not use expensive physics simulation when a simple movement calculation is sufficient.

### Projectile impact

When a projectile reaches its target:

1. Verify that the target is still valid.
2. Apply damage exactly once.
3. Trigger the appropriate hit feedback.
4. Destroy the projectile.

If the target is defeated or removed before impact:

- Do not apply damage to an invalid object.
- Clean up the projectile appropriately.
- Do not crash or retain stale references.

Avoid allowing projectiles to deal damage multiple times.

---

## 7. Damage System

Implement centralized damage handling.

Requirements:

- Accept a valid enemy and damage amount.
- Apply damage to enemy health.
- Prevent health from falling below zero.
- Update the enemy health bar.
- Detect when an enemy is defeated.
- Ensure defeat is processed exactly once.

For now, use straightforward damage.

Do not implement armor, resistance, critical hits, or status effects yet.

These can be added later without rewriting the basic damage flow.

### Enemy defeat

When an enemy reaches zero health:

1. Mark it as defeated.
2. Prevent further targeting.
3. Prevent further damage.
4. Trigger defeat feedback.
5. Remove it from active enemy tracking.
6. Clean up its visual objects.
7. Notify the relevant gameplay systems.

Do not immediately destroy an enemy in the middle of an update if doing so would invalidate active iteration.

Use safe collection cleanup or an appropriate deferred-removal approach.

Important:

- A defeated enemy must not reach the map exit.
- A defeated enemy must not be processed as an escaped enemy.
- A defeated enemy must not trigger defeat multiple times.
- Multiple projectiles hitting the same enemy must not produce duplicate defeat events.

---

## 8. Enemy Combat Feedback

Add basic visual feedback.

When an enemy is hit:

- Show a short hit flash or visual reaction.
- Update its health bar.
- Keep the enemy visible and recognizable.

When an enemy is defeated:

- Show a small impact or destruction effect.
- Remove the enemy cleanly.

Keep effects lightweight.

Do not implement elaborate animations or particle systems yet.

Respect the existing pixel-art visual direction and `docs/ART_BIBLE.md`.

---

## 9. Tower Visual Feedback

Towers should communicate their combat state.

Add simple feedback:

- A visible firing effect.
- A brief muzzle flash or equivalent visual indicator.
- A projectile visibly leaving the tower.
- Optional subtle aiming indication if it fits the existing style.

The tower's range visualization from Phase 3 should continue to work.

Do not let combat visuals interfere with tower selection or placement.

Avoid unnecessary per-frame graphics redraws.

---

## 10. Game State and Event Integration

Integrate combat into the existing game architecture.

Use the project's existing typed event system or establish appropriate typed events if missing.

Suggested events:

- `tower:target-acquired`
- `tower:attack-started`
- `projectile:created`
- `projectile:hit`
- `enemy:damaged`
- `enemy:defeated`

Use consistent naming with existing events.

Ensure events are emitted at the correct time and exactly once where appropriate.

Do not use events as a replacement for direct function calls when a simple direct call is clearer.

Keep a single source of truth for:

- Active enemies.
- Placed towers.
- Active projectiles.
- Enemy health.
- Combat state.

Avoid duplicated collections that can become inconsistent.

---

## 11. Update Loop and Performance

Combat must remain efficient with multiple towers and enemies.

Requirements:

- Use frame-rate-independent updates.
- Avoid unnecessary object allocation inside hot update loops.
- Avoid repeated full collection scans where they can be reasonably reduced.
- Avoid excessive target switching.
- Clean up destroyed projectiles.
- Clean up defeated enemies.
- Prevent stale references.
- Avoid creating new graphics objects every frame.

Do not introduce complex spatial partitioning prematurely.

A straightforward range check is sufficient for the initial game scale.

Keep performance decisions proportional to the expected number of towers and enemies.

---

## 12. Mobile and Browser Compatibility

Verify combat works on mobile browsers.

Requirements:

- Combat proceeds normally during touch interactions.
- Tapping the battlefield does not accidentally interrupt combat.
- UI overlays do not block gameplay updates unexpectedly.
- Projectiles and enemies remain visible at mobile viewport sizes.
- Resizing does not break world-space combat calculations.

Combat should operate in world coordinates, independent of the screen layout.

---

## 13. Testing

Add meaningful tests for combat behavior.

Use Vitest for isolated logic and Playwright for browser-level verification.

### Targeting tests

Verify:

- Enemies inside range can be targeted.
- Enemies outside range cannot be targeted.
- Dead enemies are ignored.
- Invalid targets are replaced.
- First selects the enemy furthest along the path.
- Last selects the enemy closest to the entrance.
- Strongest selects the highest-health enemy.
- Weakest selects the lowest-health enemy.
- Nearest selects the closest enemy.
- Equal-priority targets are resolved deterministically.

### Attack timing tests

Verify:

- Towers respect attack cooldowns.
- Attack rate matches configured attacks per second.
- Delta time is handled correctly.
- Towers do not fire without a valid target.
- Towers resume attacking when targets become available.

### Projectile tests

Verify:

- Projectiles move toward their targets.
- Projectile movement is frame-rate independent.
- Projectiles can hit moving targets.
- Projectile damage occurs exactly once.
- Invalid targets do not cause crashes.
- Projectiles are cleaned up correctly.

### Damage and defeat tests

Verify:

- Enemy health decreases correctly.
- Health never becomes negative.
- Enemy defeat occurs at zero health.
- Defeat is processed exactly once.
- Defeated enemies cannot be targeted again.
- Defeated enemies cannot reach the exit.
- Multiple projectiles do not cause duplicate defeat events.

### Integration tests

Verify:

- A placed tower acquires an enemy.
- A tower fires a projectile.
- A projectile hits the enemy.
- Enemy health decreases.
- Enemy defeat removes it from active gameplay.

### Browser tests

Use Playwright to verify:

- The game starts normally.
- A tower can be placed.
- Starting a wave spawns enemies.
- A placed tower automatically attacks enemies.
- Projectiles are visible.
- Enemies lose health and are defeated.
- Multiple enemies and towers can operate simultaneously.

Use deterministic test data or controlled gameplay conditions wherever practical.

Do not rely on arbitrary sleep durations when a more reliable observable condition can be used.

---

## 14. Scope Restrictions

Do NOT implement:

- Multiple tower types.
- Tower upgrades.
- Tower selling.
- Complex armor systems.
- Critical hits.
- Elemental damage.
- Status effects.
- Area-of-effect attacks.
- Splash damage.
- Chain attacks.
- Boss mechanics.
- Advanced projectile physics.
- Final combat balancing.

Keep this phase focused on a complete, reliable basic combat loop.

---

## 15. Verification and Code Review

Before finishing:

1. Run relevant unit tests.
2. Run integration tests.
3. Run TypeScript checks.
4. Run the production build.
5. Run Playwright browser tests where supported.
6. Review the changes using the `code-review` skill.
7. Fix confirmed issues.
8. Verify that Phases 1–3 still work.

Pay special attention to:

- Duplicate damage.
- Duplicate defeat events.
- Stale target references.
- Projectiles surviving invalid targets.
- Incorrect attack cooldowns.
- Enemy cleanup.
- Memory leaks.
- Incorrect Phaser 4 lifecycle usage.

Do not claim tests passed unless they actually ran successfully.

---

## 16. Final Report

When finished, report:

1. Files created or modified.
2. Combat architecture and responsibilities.
3. How target acquisition works.
4. How targeting modes work.
5. How attack cooldowns are calculated.
6. How projectiles move and detect impacts.
7. How damage and enemy defeat are handled.
8. Tests executed and actual results.
9. Known limitations.
10. Recommended next phase.

The result must be a functional combat system where a Basic Tower automatically targets enemies, fires projectiles, damages them, and defeats them.
