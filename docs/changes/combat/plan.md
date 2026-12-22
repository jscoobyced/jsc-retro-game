# Plan: Tower Combat

This plan turns `intent.md` and the spec already updated on this branch into build work. IDs such as G49 are the spec's requirements. The intent wins over the spec, and the spec wins over this plan.

**Baseline:** `8b6b711e8054cc9879ddb6cf9198571da03bdfb4c7fe98168d50a05032e81c82` (the branch's `git merge-base main HEAD` — `Purchase - Done`).

**New dependencies:** none.

**Things the build adds that the spec doesn't say yet:** none — the design stage already put the combat file tree, the `defeatedEnemies` state field and the `data-defeated-enemies` seam, the `ENEMY_DAMAGED`/`ENEMY_DEFEATED` events, the mockup-2 feedback and the `targeting`/`combat`/`combat.spec` tests in the spec.

## Files that change

### What the parts agree on

The numbered contracts below are the shared surface; every file in this plan builds against them.

**C1. `TargetingMode` and `TowerConfig` (`data/tower.ts`).** `export type TargetingMode = 'First' | 'Last' | 'Strongest' | 'Weakest' | 'Nearest'` lives in `systems/TargetingSystem.ts`; `data/tower.ts` imports it type-only. `TowerConfig` gains `projectileSpeed: number` (design px/s) and `targetingMode: TargetingMode`. `BASIC_TOWER` becomes `cost 50, damage 20, range 150, attackSpeed 1, projectileSpeed 300, targetingMode 'First'` (G36); its "display data only" comment is gone.

**C2. The `Enemy` API (`entities/Enemy.ts`).** What the combat systems read, in addition to what exists: the constructor gains `id: number` (spawn order, assigned by a scene counter) → `getId(): number`; `getHealth(): number`; `getProgress(): number` (path distance, G24); `getPosition(): { x: number; y: number }`; `getRadius(): number` (size / 2); `isAlive(): boolean` — not defeated, not finished, not destroyed; `setDefeated(): void` — idempotent mark, no visuals, no events (the scene does the cleanup); `hitFlash(): void` — fills the body `ui-text` for one frame, restored by the next `update()`. `update()` early-returns when defeated as well as when finished (a defeated enemy never reaches the exit, G28). The existing `setHealth` (clamp at 0 + bar update) stays the only way health enters the entity.

**C3. Events (`events/GameEvents.ts`).** `ENEMY_DAMAGED = 'enemy-damaged'`, payload `{ enemyId: number; health: number }`; `ENEMY_DEFEATED = 'enemy-defeated'`, payload `{ enemyId: number }`; both join `GameEventMap`. `WaveStateChangedPayload` gains `defeatedEnemies: number` — the five wave fields travel together (G11, G13).

**C4. `GameStateManager`.** State field `defeatedEnemies: number` (initial 0). `enemyDamaged(enemyId, health)` — emits `ENEMY_DAMAGED` only; no state field (health lives on the entity). `enemyDefeated(enemyId)` — `activeEnemies -= 1`, `defeatedEnemies += 1`, then the same completion check as `enemyEscaped` (to-spawn 0 and active 0 → wave inactive, wave +1, `WAVE_CHANGED`); emits `ENEMY_DEFEATED`, then `WAVE_CHANGED` (when completing), then `WAVE_STATE_CHANGED`. `waveState()` returns the five-field payload.

**C5. `WaveSpawner.enemyDefeated(enemy)`.** Splices the enemy from the active collection (mirror of `enemyExited`) and calls `manager.enemyDefeated(enemy.getId())`. The scene calls it only in the deferred step — never mid-iteration (G52).

**C6. `TargetingSystem` (`systems/TargetingSystem.ts`, pure TS).**

```ts
export interface TowerView {
  id: number;
  x: number;
  y: number;
  config: TowerConfig;
}
class TargetingSystem {
  select(tower: TowerView, candidates: readonly Enemy[]): Enemy | null;
}
```

Candidates are filtered to `isAlive()` and distance to the tower ≤ `config.range`; the choice per `config.targetingMode`: First = greatest `getProgress()`, Last = smallest, Strongest = greatest `getHealth()`, Weakest = smallest, Nearest = smallest distance; ties resolve to the lower `getId()` (spawn order). No Phaser.

**C7. `CombatSystem` (`systems/CombatSystem.ts`, pure TS).**

```ts
export interface Fire {
  id: number;
  x: number;
  y: number;
  damage: number;
  projectileSpeed: number;
  target: Enemy;
}
class CombatSystem {
  constructor(manager: GameStateManager, targeting: TargetingSystem);
  tick(deltaMs: number, towers: readonly TowerView[], candidates: readonly Enemy[]): Fire[];
  resolveImpact(fire: Fire, target: Enemy): void;
  drainDefeated(): Enemy[];
}
```

Per-tower state: `cooldownMs` and a kept `target` (the "kept until it is not" of G50 — no per-frame re-scan). `tick`: a tower with a running cooldown subtracts delta (floored at 0) and skips; a ready tower re-validates its kept target (alive and in range, else re-select via C6), emits one `Fire` if it has one and sets `cooldownMs = 1000 / config.attackSpeed`; a tower with no target keeps cooldown 0, so it fires on the first tick a target appears (G49). `resolveImpact`: if `!target.isAlive()`, return — no damage, no event (G51); otherwise health = max(health − damage, 0), `target.setHealth(health)`, `target.hitFlash()`, `manager.enemyDamaged(id, health)`; at health 0 it calls `target.setDefeated()` and pushes the enemy into the internal defeated list — the event and the count happen at the deferred step (C4, C5), so defeat is processed once even under concurrent impacts (G52). `drainDefeated()` returns and clears the list.

**C8. `Projectile` (`entities/Projectile.ts`, Phaser).** `constructor(scene, x, y, speed, target: Enemy, onImpact: () => void)`; `update(deltaMs)`: if `!target.isAlive()`, destroy — no damage (G51); otherwise home toward `target.getPosition()` at `speed` px/s, moving at most `min(step, remaining)` so it can never tunnel; impact when the remaining distance is ≤ the step (or ≤ `target.getRadius()`): snap, call `onImpact()` exactly once, destroy. `isDestroyed` getter. Visual per mockup 2: 8×8 `ui-text` square body, two 4×4 `ink`-50% trail squares centered 8 and 16 px behind the body along the travel direction, and a 4×4 `accent` spark at the impact position drawn before the impact call (G53).

**C9. `GameScene` wiring.** `create()` builds `combat = new CombatSystem(manager, new TargetingSystem())`; the scene keeps `projectiles: Projectile[]` and a `nextEnemyId` counter passed to each new `Enemy`. `update()` (the pause gate is unchanged): `spawner.tick` → `fires = combat.tick(…, towerViews(), spawner.activeEnemies)` → for each `Fire` create its `Projectile` (`onImpact` bound to `combat.resolveImpact(fire, fire.target)`) plus a 6×6 `accent` muzzle flash at the tower position (G53) → the enemy loop skips `!isAlive()` → the projectile loop updates the non-destroyed → deferred step: for each `combat.drainDefeated()`, `spawner.enemyDefeated(enemy)`, then a defeat burst of five 4×4 squares in `enemy`/`ui-text` tones at the death position (mockup 2), then `enemy.destroy()`. `towerViews()` maps the scene's `Tower` entities (C10) into `TowerView`. `shutdown()` destroys the projectiles too.

**C10. `Tower` (`entities/Tower.ts`).** The constructor gains `id: number` and the entity keeps its `config: TowerConfig` reference (G37); `id`, `x` and `y` getters. `GameScene.onTowerPlaced` passes the placed tower's id.

**C11. The seam (`main.ts`).** `data-defeated-enemies`, projected on load and on every `WAVE_STATE_CHANGED` (the payload now carries it), in the same style as the other wave seams (T3, architecture.md).

### Existing files

| File                                    | Change                                                                                                                                                                                                                                                                                                                                     |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/game/data/tower.ts`                | C1: the two new `TowerConfig` fields, the `BASIC_TOWER` combat values, the stale "display data only" comment removed                                                                                                                                                                                                                       |
| `src/game/events/GameEvents.ts`         | C3: the two new events with their payload interfaces and `GameEventMap` entries; the five-field `WaveStateChangedPayload`                                                                                                                                                                                                                  |
| `src/game/managers/GameStateManager.ts` | C4: the `defeatedEnemies` field, `enemyDamaged()`, `enemyDefeated()` (the `enemyEscaped` mirror plus completion), the five-field `waveState()`                                                                                                                                                                                             |
| `src/game/systems/WaveSpawner.ts`       | C5: `enemyDefeated(enemy)`                                                                                                                                                                                                                                                                                                                 |
| `src/game/entities/Enemy.ts`            | C2: id + the combat getters, `isAlive`/`setDefeated`/`hitFlash`, the defeated guard in `update()`                                                                                                                                                                                                                                          |
| `src/game/entities/Tower.ts`            | C10: id, the config reference, the getters                                                                                                                                                                                                                                                                                                 |
| `src/game/scenes/GameScene.ts`          | C9: the combat wiring, the projectile list, the enemy-id counter, the mockup-2 feedback, the shutdown cleanup                                                                                                                                                                                                                              |
| `src/main.ts`                           | C11: the `data-defeated-enemies` seam                                                                                                                                                                                                                                                                                                      |
| `tests/unit/game-state.test.ts`         | `INITIAL` gains `defeatedEnemies: 0`; the two exact `WAVE_STATE_CHANGED` payload `toEqual`s gain the field; new tests: `enemyDamaged` (event once with id + health, no state field), `enemyDefeated` (active −1, defeated +1, `ENEMY_DEFEATED` once, five-field payload, the wave completes on defeat — inactive, wave +1, `WAVE_CHANGED`) |
| `tests/unit/wave-spawner.test.ts`       | New: `enemyDefeated` drops the enemy from the active collection and the wave completes on defeats alone (G31)                                                                                                                                                                                                                              |
| `tests/unit/placement.test.ts`          | The `BASIC_TOWER` `toEqual` becomes the C1 values                                                                                                                                                                                                                                                                                          |
| `docs/STATUS.md`                        | A "Done" line for `combat`                                                                                                                                                                                                                                                                                                                 |
| `README.md`                             | The current state: combat is live (towers fight the wave, enemies can be defeated, the defeated-enemy seam) and the file tree: `systems/` gains TargetingSystem and CombatSystem, `entities/` gains Projectile                                                                                                                             |

### New files

| File                                  | What it holds                                                                                                                                                                                                           |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/game/systems/TargetingSystem.ts` | C6: `TargetingMode`, `TowerView`, the per-mode target selection over in-range alive enemies (G50, no Phaser)                                                                                                            |
| `src/game/systems/CombatSystem.ts`    | C7: `Fire`, the per-tower cooldowns and kept targets, `tick`, `resolveImpact`, `drainDefeated` (G49, G52, no Phaser)                                                                                                    |
| `src/game/entities/Projectile.ts`     | C8: the homing projectile, the distance impact, the cleanup on an invalid target, the mockup-2 visuals (G51, G53, Phaser)                                                                                               |
| `tests/unit/targeting.test.ts`        | T1: each mode's selection, the range filter, the dead/finished filter, the deterministic tie-break (G50) — fake enemies cast the way `wave-spawner.test.ts` does                                                        |
| `tests/unit/combat.test.ts`           | T1: cooldown timing with explicit deltas, no fire without a valid target, resuming, damage exactly once, health clamped at zero, defeat processed exactly once, a defeated enemy never re-targeted or escaped (G49–G52) |
| `tests/e2e/combat.spec.ts`            | T3: two towers placed, Start Wave, the defeated seam rises to the wave size with the escaped seam at 0, the wave completes                                                                                              |

### Docs

| File                              | Change                                                                               |
| --------------------------------- | ------------------------------------------------------------------------------------ |
| `docs/spec.md`, `docs/specs/*.md` | Already updated on this branch (design stage). The build adds anything else it finds |
| `docs/STATUS.md`                  | What was added                                                                       |
| `README.md`                       | The current state and the file tree (see above)                                      |

### Tests that state something this change alters

Searched all of `tests/` for `BASIC_TOWER`, `WAVE_STATE_CHANGED`, `defeated`, `escapedEnemies`, `INITIAL` and the wave seams:

- `tests/unit/placement.test.ts:25–32` — the `BASIC_TOWER` `toEqual` (damage 10, range 120, no `projectileSpeed`/`targetingMode`). **Breaks** — rewritten to the C1 values.
- `tests/unit/game-state.test.ts:13–27` — `INITIAL` has no `defeatedEnemies`, asserted with a full `toEqual`. **Breaks** — the field is added.
- `tests/unit/game-state.test.ts:137–140` — the `startWave` payload `toEqual` with four fields. **Breaks** — gains `defeatedEnemies: 0`.
- `tests/unit/game-state.test.ts:190–195` — the completed wave's final payload `toEqual` with four fields. **Breaks** — gains `defeatedEnemies: 0` (escaped stays 5).
- `tests/unit/game-state.test.ts` "keep the four fields in step" — `toMatchObject` state assertions, tolerant of the new field; stays green, only its "four fields" wording becomes five.
- `tests/unit/wave-spawner.test.ts:122` — the completion test drives escapes only (`escapedEnemies === 5`). Stays green; the new defeat-completion test joins it (G31 is now "defeated or escaped").
- `tests/unit/path.test.ts:95–97` — `BASIC_ENEMY`, `WAVE_SIZE`, `SPAWN_INTERVAL_MS`: the enemy config is untouched by this change. No edit.
- `tests/e2e/battlefield.spec.ts` — places no tower, so no combat runs; it waits only on the wave and escaped seams. Stays green, no edit.
- `tests/e2e/placement.spec.ts` — places two towers but never starts a wave. Stays green, no edit.
- `tests/e2e/smoke.spec.ts`, `tests/unit/game-config.test.ts`, `constants.test.ts`, `color.test.ts` — nothing they assert changes. No edit.

## Order of work

Phases. Each ends with `pnpm check:fast` passing; the last phase ends with the full `pnpm check`.

1. **Phase 1: config, events and state (G36, G11, G13, G52 state).** `data/tower.ts` (C1), `GameEvents.ts` (C3), `GameStateManager.ts` (C4), `WaveSpawner.ts` (C5). Then the test rewrites listed above (`BASIC_TOWER`, `INITIAL`, the two payload `toEqual`s) and the new unit tests: the game-state defeat tests and the wave-spawner defeat-completion test. What it proves: the state and event contract in Node — the five-field wave state, the defeat events emitted once, the wave completing on a defeat — with nothing else touched yet.
2. **Phase 2: the entity API (G24, G28, G37, G52 mark).** `Enemy.ts` (C2) and `Tower.ts` (C10): the id, the combat getters, `isAlive`/`setDefeated`/`hitFlash`, the defeated guard in `update()`, the config reference. No behavior changes yet — nothing calls the new methods, so every existing test stays green. What it proves: the API the systems consume exists, compiles and keeps the existing movement and escape paths intact.
3. **Phase 3: the pure combat systems (G49, G50, G52).** `TargetingSystem.ts` (C6) with `tests/unit/targeting.test.ts`, then `CombatSystem.ts` (C7) with `tests/unit/combat.test.ts` — fake enemies the way `wave-spawner.test.ts` casts them. What it proves, in Node with explicit deltas: each mode's selection plus the range/dead/finished filters and the id tie-break; a tower fires at exactly `1 / attackSpeed` and never faster, never without a valid target, and resumes on the first tick a target appears; the kept target is dropped when it dies, leaves range or escapes; damage lands exactly once per impact and health never goes below zero; two concurrent impacts on one enemy produce one defeat.
4. **Phase 4: the projectile, the scene and the seam (G51, G52 removal, G53, T3).** `Projectile.ts` (C8), `GameScene.ts` (C9), `main.ts` (C11), the mockup-2 feedback (muzzle flash, hit flash + spark, defeat burst). The e2e is not run here — it is manual-only and runs in the Test stage via the browser bridge in `docs/STATUS.md`. What it proves, by inspection against `docs/mockups/combat/chosen-design.html` plus the unit suite staying green: the scene drives spawner → combat → enemies → projectiles → the deferred defeat step in that order, and the feedback matches the chosen design.
5. **Phase 5: the e2e, the docs and the full check.** `tests/e2e/combat.spec.ts` (below), the `README.md` and `docs/STATUS.md` updates, then `pnpm check` — the build's final gate: format, lint, types, secrets, and the unit tests with the 80% coverage floor (TargetingSystem and CombatSystem are covered by the Phase 3 tests; `Enemy`, `Tower` and `Projectile` sit in the existing `entities/**` exclusion, T2).

The e2e places the towers at `TOWER_A_TAP = { x: 368, y: 80 }` and `TOWER_B_TAP = { x: 448, y: 80 }`: both 16-aligned (they snap to themselves), valid terrain — the footprint (y 56–104) sits below the HUD bar (48) and clear of the top path band (which starts at y 116) and of the terrain cluster at (480, 64) — one footprint apart (80 > 48), and both within the 150 range of the first path segment (60 px to the centerline). With two towers at 1 attack/s and First targeting, every enemy is exposed on the first segment for ≈4 s and needs 5 hits at a combined 2/s, so all five die before the (820, 140) corner: the defeated seam rises to 5, the escaped seam stays 0, the wave completes. If the builder's `PlacementSystem.canPlace` check disagrees, pick another 16-aligned pair with the same properties — the plan's constraint is the property, not the number.

The plan ends with the build. Test, review and `docs/IMPROVE.md` come after.

## Risks

- **Live tests state the old shapes.** Three exact `toEqual`s plus `INITIAL` assert the four-field payload and the old tower values (listed above). Missing any of them turns the suite red at the end of Phase 1 instead of failing the assumption early. Dealt with in Phase 1: they are the first things rewritten, and the "Tests that state something this change alters" list is the complete one (full search, above).
- **Defeat versus escape in the same frame (G28, G52).** A double count — one enemy both escaped and defeated — would corrupt the wave-completion counts. The `update()` order is the guard: the enemy loop runs before the projectile loop, so an enemy that reaches the exit is removed before any projectile can hit it (and `isAlive()` is then false, so no damage lands); a defeated enemy is removed before the next enemy loop, and `Enemy.update()` itself early-returns when defeated. Dealt with in Phases 2 and 4; the unit suite covers the manager-level half (completion on defeat, completion on escape).
- **The kept-target rule (G50).** No per-frame re-scan, yet the target must be dropped the moment it dies, leaves range or escapes — and a tower must fire on the first tick a target appears, which means the cooldown must not accumulate while no target exists. A naive always-accumulate cooldown makes a tower fire up to a full interval late. Dealt with in Phase 3: the kept-target re-validation and the no-accumulate-while-idle rule are both asserted in `combat.test.ts`.
- **Duplicate damage or defeat (G51, G52).** Several projectiles can land on the same enemy in the same frame, before the deferred removal. The `isAlive()` guard in `resolveImpact` plus the idempotent `setDefeated()` make the second impact a no-op; `ENEMY_DAMAGED` is once per impact, `ENEMY_DEFEATED` once per enemy. Dealt with in Phase 3 (the concurrent-impacts test).
- **Projectile tunneling or lingering (G51).** At 300 px/s a coarse frame could step past a 32 px enemy, and a dead target must never keep a projectile alive. The step is clamped to the remaining distance and impact fires when the remaining distance is within the step (or the enemy's radius), so the projectile converges at any frame rate; a not-alive target destroys it without damage. Dealt with in Phase 4; the e2e (Test stage) sees the settled result.
- **The five-field payload ripples to its consumers.** `main.ts`'s `syncWaveState` (C11) and the HUD's `WAVE_STATE_CHANGED` listener are the consumers; the HUD reads only the fields it uses and needs no edit. Dealt with in Phases 1 and 4; the re-run of the existing e2e specs in the Test stage is the backstop.
- **Decided against, and why:** (a) A separate `DamageSystem` — the intent suggests it, but the damage logic is `resolveImpact` in the CombatSystem, which the spec names as the applier (G52); a fourth stateless system is the "unnecessary manager" the intent warns against. (b) Per-enemy health in the state — the state holds counts (G11); health lives on the entity and `ENEMY_DAMAGED` carries the value. (c) Phaser physics for the projectiles — the intent forbids a physics simulation where a movement calculation suffices (G51). (d) Re-scanning targets every frame — G50 keeps a valid target until it is not. (e) The intent's `tower:attack-started` / `projectile:*` events — the spec, which wins, defines only `ENEMY_DAMAGED` and `ENEMY_DEFEATED`, and firing is a direct callback, which the intent itself prefers to an event. (f) Splicing the active collection inside `resolveImpact` — the deferred step (C5) is the single safe removal point, and it keeps the visual cleanup with it.

## Proof

| Test                                                                            | Level      | What it proves                                                                                                                                                                                                                                                                                                                                                                                                                                     | Spec ids           |
| ------------------------------------------------------------------------------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| `targeting.test.ts` (new)                                                       | unit       | each mode picks the right in-range enemy (First furthest along, Last closest to the entrance, Strongest/Weakest by current health, Nearest by distance); out-of-range, defeated and finished enemies are never targeted; equal values resolve to the lower id                                                                                                                                                                                      | G50                |
| `combat.test.ts` (new)                                                          | unit       | a tower fires at exactly `1 / attackSpeed` under explicit deltas and never faster; no fire without a valid target; a tower resumes on the first tick a target appears; the kept target is dropped when it dies, leaves range or escapes; damage exactly once per impact, health clamped at zero; two concurrent impacts on one enemy produce exactly one `ENEMY_DEFEATED` and one removal; a defeated enemy is never re-targeted and never escaped | G49–G52            |
| `game-state.test.ts` (new defeat tests)                                         | unit       | `enemyDamaged` emits `ENEMY_DAMAGED` once with the id and current health and touches no state field; `enemyDefeated` decrements active, increments defeated, emits `ENEMY_DEFEATED` once, emits the five-field `WAVE_STATE_CHANGED`, and completes the wave on defeat (inactive, wave +1, `WAVE_CHANGED`)                                                                                                                                          | G11, G13, G31, G52 |
| `wave-spawner.test.ts` (new)                                                    | unit       | `enemyDefeated` drops the enemy from the active collection and a wave completes on defeats alone                                                                                                                                                                                                                                                                                                                                                   | G29, G31           |
| `placement.test.ts` (rewritten)                                                 | unit       | the Basic Tower's combat values: damage 20, range 150, projectileSpeed 300, targetingMode First                                                                                                                                                                                                                                                                                                                                                    | G36                |
| `combat.spec.ts` (new)                                                          | end-to-end | two towers are placed (the currency seam falls 100 → 50 → 0); Start Wave begins the wave; the defeated-enemy seam rises to the wave size with the escaped seam at 0 and the active-enemy count falling to 0; the wave completes and the Start Wave button re-enables                                                                                                                                                                               | G31, G49–G52       |
| `smoke.spec.ts`, `battlefield.spec.ts`, `placement.spec.ts` (re-run, unchanged) | end-to-end | nothing else regressed: the no-tower wave still escapes all five, the placement flow and the menu are untouched                                                                                                                                                                                                                                                                                                                                    | G1–G48             |
| Unit suite speed and determinism                                                | unit       | every unit test, old and new, runs in Node with explicit deltas — no timers, no real-time waits, no dependence on animation timing (T5)                                                                                                                                                                                                                                                                                                            | T5                 |
