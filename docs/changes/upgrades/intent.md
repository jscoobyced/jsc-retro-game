# Phase 6: Tower Upgrades, Enemy Variety, and Difficulty Progression

Implement Phase 6 of the mobile-first retro pixel-art tower defense game.

## Project constraints

- Use the existing Phaser 4 + TypeScript + Vite project.
- Preserve the current architecture, naming conventions, coding style, and existing gameplay.
- Use installed Phaser 4 APIs. Verify exact APIs with Context7 and official Phaser documentation when needed. Do not assume Phaser 3 APIs.
- Keep gameplay logic modular, testable, and data-driven.
- Use Vitest for unit and integration tests and Playwright for browser-level tests where appropriate.
- Do not introduce external services, AI image-generation services, or unnecessary dependencies.
- Keep the game playable in mobile browsers with touch input and responsive layouts.

## First: inspect the existing implementation

Before making changes:

1. Inspect the existing architecture, project structure, and relevant OpenCode skills.
2. Inspect tower definitions, tower placement, targeting, attack, projectile, and damage systems.
3. Inspect enemy definitions, movement, health, rewards, escape behavior, and status effects.
4. Inspect wave definitions, wave progression, economy, and player state.
5. Inspect tower selection UI, HUD, and existing interaction patterns.
6. Identify the existing event system and testing conventions.

Write a short implementation plan based on the actual codebase.

Extend existing systems. Do not create duplicate tower, enemy, economy, or wave managers.

---

## 1. Tower upgrade system

Implement a configurable tower upgrade system.

Each tower should have:

- A current upgrade level.
- A maximum upgrade level.
- Configurable upgrade costs.
- Upgrade effects.
- A clear way to inspect its current stats.
- A clear way to purchase the next upgrade.

Use data-driven upgrade definitions rather than hardcoding upgrade behavior into UI components.

### Upgradeable stats

Support upgrades for relevant existing tower properties, such as:

- Damage.
- Attack speed.
- Attack range.
- Projectile speed, if relevant.
- Special effects, if supported by the current combat system.

Not every tower needs every upgrade type.

### Upgrade behavior

Requirements:

1. Towers begin at their configured base level.
2. Each successful purchase advances the tower by exactly one level.
3. The economy system validates and deducts the upgrade cost.
4. Unaffordable upgrades must not change tower stats or currency.
5. A tower at maximum level cannot be upgraded.
6. Tower stats must update immediately after a successful upgrade.
7. Existing combat behavior must use the updated stats.
8. Failed upgrades must not partially modify tower state.
9. Upgrade purchases must be processed exactly once.

Use the existing economy transaction pattern. Avoid duplicating currency logic.

### Upgrade pricing

Define upgrade costs in tower configuration data.

Costs may increase by level. Keep the progression easy to rebalance.

Do not introduce arbitrary formulas throughout the gameplay code. Prefer explicit configuration or a clearly isolated pricing function.

### Upgrade UI

Extend the existing tower selection/details UI.

When the player selects a tower, show:

- Tower name and type.
- Current level.
- Current damage.
- Current attack speed.
- Current range.
- Upgrade cost.
- Expected stat changes from the next upgrade.
- An Upgrade button.
- A maximum-level indicator when applicable.

The UI must clearly communicate when an upgrade is unaffordable.

Update the UI immediately when currency or tower stats change.

Ensure the upgrade interface works on mobile touch screens and does not obstruct important gameplay areas.

Do not create a completely new UI framework.

---

## 2. Tower upgrade design

Create meaningful upgrade paths that support different strategic choices.

For example:

- A basic tower may focus on damage and range.
- A rapid-fire tower may focus on attack speed.
- A splash-damage tower may focus on area damage or effect radius, if such a tower exists.

Use only tower types that are already implemented, unless the current design genuinely needs another tower type.

For the initial implementation, keep upgrades relatively simple:

- Prefer a small number of upgrade levels.
- Make each upgrade noticeably useful.
- Avoid upgrades that only change a stat by an insignificant amount.
- Avoid making one tower universally superior.

If the current game supports only one tower type, implement a solid upgrade path for that tower rather than expanding the tower roster unnecessarily.

---

## 3. Enemy variety

Introduce additional enemy archetypes that require different tower strategies.

First inspect the existing enemy types. Preserve their identities and avoid creating redundant variants.

Add a small, balanced set of new enemy types as appropriate.

Potential archetypes:

### Fast enemy

- Moves faster than the basic enemy.
- Has relatively low health.
- Tests whether the player can cover the path effectively.

### Armored enemy

- Moves slowly.
- Has higher durability.
- May reduce incoming damage through armor or another simple mitigation mechanic.

### Heavy enemy

- Has high health.
- Moves slowly.
- Requires sustained damage to defeat.

### Swarm enemy

- Has low individual health.
- Appears in larger groups.
- Tests attack speed and target selection.

### Optional special enemy

Only if it adds meaningful gameplay variety without significantly increasing complexity.

Do not add all archetypes automatically. Choose a manageable set that fits the existing tower and combat systems.

### Enemy configuration

Enemy properties should be data-driven.

Support relevant properties such as:

- Maximum health.
- Movement speed.
- Currency reward.
- Damage dealt to player lives when escaping.
- Armor or damage reduction, if implemented.
- Visual appearance.
- Optional special abilities.

Use the existing enemy configuration and factory systems.

Avoid spreading enemy-type checks throughout combat code. Prefer configuration properties and reusable behavior components.

### Enemy visual differentiation

Make enemy types visually distinguishable using the existing SVG/pixel-art asset workflow.

Requirements:

- Use hand-authored SVG assets.
- Do not use GPU or AI image-generation services.
- Preserve the existing art bible, palette, pixel-grid conventions, and visual style.
- Use distinct silhouettes and a small number of visual details.
- Ensure enemies remain recognizable at mobile screen sizes.
- Preserve crisp pixel-art rendering.

Reuse existing animation and asset-loading systems where possible.

---

## 4. Combat interactions

Make sure the new enemy types work correctly with the existing combat system.

Implement only the mechanics needed by the chosen enemy archetypes.

Potential mechanics:

- Armor reduces incoming damage.
- Fast movement makes target priority more meaningful.
- High-health enemies reward sustained damage.
- Swarm enemies reward rapid-fire or area damage.

If implementing armor:

- Define armor behavior precisely.
- Prevent damage from becoming negative.
- Keep damage calculations in a centralized, testable location.
- Make the actual damage dealt observable for feedback and testing.

If adding special enemy abilities:

- Keep them isolated and data-driven where practical.
- Ensure they clean up correctly when enemies are defeated or escape.
- Avoid unnecessary complexity such as complex status-effect stacking unless the current game already supports it.

Verify that all enemy types work with:

- Tower targeting modes.
- Projectile collision or hit detection.
- Damage application.
- Enemy defeat rewards.
- Enemy escape and life loss.
- Wave completion tracking.

---

## 5. Difficulty progression

Improve wave progression so difficulty increases in a controlled, understandable way.

Use the existing wave configuration system.

Introduce a progression that gradually increases challenge through a combination of:

- Enemy counts.
- Enemy health.
- Enemy movement speed.
- Enemy composition.
- Spawn intervals.
- Introduction of new enemy types.

Do not increase every difficulty variable in every wave. Create a progression with variety and breathing room.

### Wave design

Create enough example waves to demonstrate a meaningful progression.

The progression should include:

1. Early waves that teach the basic mechanics.
2. Waves that introduce new enemy archetypes gradually.
3. Mixed enemy compositions that require different strategies.
4. Later waves that combine enemy types in more challenging ways.
5. A suitable final challenge within the existing configured wave structure.

Do not make later waves difficult solely by multiplying enemy health.

Avoid sudden, unexplained difficulty spikes.

### Difficulty configuration

Centralize the following values:

- Enemy health scaling, if used.
- Enemy movement scaling, if used.
- Enemy count scaling, if used.
- Spawn interval scaling, if used.
- Enemy introduction wave numbers.
- Wave composition.

Prefer explicit wave configurations when they provide clearer balancing control than a universal scaling formula.

Ensure difficulty changes are deterministic and reproducible.

---

## 6. Balance and progression

Review the existing tower costs, upgrade costs, enemy rewards, starting currency, and wave compositions together.

The economy should support meaningful decisions:

- Buy another tower or upgrade an existing one.
- Invest in damage or coverage.
- Save currency for a more expensive purchase.
- Adapt tower placement to different enemy compositions.

Avoid making upgrades so cheap that the player always upgrades immediately.

Avoid making upgrades so expensive that they are rarely viable.

Avoid making enemy rewards so generous that tower placement and upgrades become trivial.

Avoid making enemies so durable that combat becomes slow and repetitive.

### Balance configuration

Keep balancing values in dedicated configuration files.

Do not scatter magic numbers across managers, entities, and UI code.

Where useful, provide comments explaining the intended role of a value.

Do not introduce an elaborate balance simulation framework. A simple, readable, data-driven configuration is sufficient.

---

## 7. Player feedback and UI

Extend the existing UI to communicate new mechanics.

Add or update:

- Tower level indicators.
- Upgrade cost and next-level stat preview.
- Enemy visual distinctions.
- Useful hit or damage feedback where appropriate.
- Clear feedback for armored or otherwise special enemies.
- Wave information that makes new enemy types understandable.

Keep the HUD compact.

Avoid adding too much information to the main gameplay screen.

Use contextual tower details rather than permanently displaying every tower statistic.

Preserve mobile-friendly touch target sizes and readable text.

---

## 8. Architecture and state management

Follow existing architecture and event conventions.

Keep responsibilities separated:

- Tower configuration defines available upgrade data.
- Tower entities or components hold current tower state.
- Upgrade logic validates and applies upgrades.
- Economy handles currency transactions.
- Combat reads the tower's current effective stats.
- Enemy configuration defines enemy properties.
- Enemy behavior handles movement and special mechanics.
- Wave configuration defines enemy composition and progression.
- UI displays state and requests actions.

Avoid allowing UI components to modify gameplay state directly.

Use typed events or the existing equivalent for changes such as:

- Tower upgraded.
- Tower upgrade failed.
- Tower stats changed.
- Enemy type spawned.
- Enemy armor absorbed damage, if applicable.
- Wave composition changed.

Clean up event listeners according to existing lifecycle conventions.

---

## 9. Testing

Add or update Vitest tests.

### Tower upgrades

- New towers begin at the correct level.
- Successful upgrades deduct the correct cost.
- Successful upgrades change the intended stats.
- Unaffordable upgrades do not change currency or stats.
- Maximum-level towers cannot be upgraded.
- Repeated requests cannot charge twice for one upgrade.
- Combat uses upgraded tower stats.
- Invalid upgrade definitions are handled safely.

### Enemy variety

- Each enemy type receives the correct configured stats.
- Enemy movement uses the configured speed.
- Enemy rewards are correct.
- Armor or damage reduction works correctly if implemented.
- Damage never becomes negative.
- Enemies can still be defeated and escape correctly.
- Enemy-specific behavior cleans up correctly.

### Difficulty progression

- Wave compositions match configuration.
- New enemy types appear in the intended waves.
- Difficulty progresses without unintended jumps.
- Wave progression is deterministic.
- Existing wave completion and economy behavior remains correct.

### Integration

- Upgrading a tower affects actual combat.
- Enemy defeat rewards remain correct for new enemy types.
- Escaping enemies still reduce lives correctly.
- Tower selection UI reflects current upgrade state.
- Currency changes refresh affordability indicators.
- Game-over and victory behavior remain intact.

Use deterministic tests and fake timers where appropriate.

Add or update Playwright coverage for the key browser-facing flows:

1. Start a wave.
2. Defeat enemies and earn currency.
3. Select a tower.
4. Purchase an upgrade.
5. Verify the currency balance changes.
6. Verify the tower's displayed level or stats change.
7. Continue through waves containing different enemy types.
8. Verify the game remains usable on a mobile-sized viewport.

Adapt the tests to the actual implementation and available test hooks.

---

## 10. Validation

After implementation:

- Run all existing Vitest tests.
- Run the new tests.
- Run relevant Playwright tests.
- Run TypeScript type checking.
- Run the production build.
- Verify the game manually in a browser if possible.
- Check mobile viewport behavior.
- Fix regressions introduced by this phase.

Report pre-existing failures separately from failures caused by this implementation.

---

## 11. Scope boundaries

Do not implement the following unless already supported and necessary:

- Tower selling and refunds.
- Complex branching upgrade trees.
- Player skill trees.
- Persistent progression or account systems.
- Multiplayer.
- Procedural maps.
- Complex enemy AI.
- Large numbers of enemy types.
- Elaborate particle or animation systems.

Keep the phase focused on upgrades, enemy variety, and difficulty progression.

Do not begin Phase 7.

---

## Completion criteria

Phase 6 is complete when:

- Towers can be upgraded through the existing economy.
- Upgrade purchases are atomic and cannot charge twice.
- Upgraded stats affect actual combat.
- The UI communicates tower level, cost, and upgrade effects.
- Several meaningfully different enemy archetypes are implemented.
- New enemy types work with existing combat, rewards, escape, and wave systems.
- Wave difficulty progresses gradually and predictably.
- Balance values are configurable and easy to adjust.
- Mobile gameplay remains usable.
- Tests, type checking, and production build pass.

At the end, provide:

1. A concise summary of implemented features.
2. Files created or modified.
3. Tower upgrade paths and costs.
4. Enemy archetypes and their distinguishing mechanics.
5. Wave progression and balancing decisions.
6. Tests added and their results.
7. Type-check and production build results.
8. Known limitations or deferred work.
9. Any architectural considerations for Phase 7.

Do not begin Phase 7 as part of this task.

## Design decisions (settled at the Design stage)

Concerns raised in the Design reply were settled as a careful developer would (headless); the owner still picks the mockups:

1. **Enemy visuals** — shape-drawn silhouettes with Phaser Graphics (the same shape-placeholder approach as the existing circle enemy and square tower), on the 16px grid with 2px `ink` outlines and palette fills. No SVG texture files: the project has no generated sprites (`public/assets/sprites/` stays empty) and the pixel-art-svg texture pipeline is reserved for later. Distinguishability is by silhouette shape (V3), not color.
2. **Enemy set** — three new types: the runner (fast, low health, no armor), the brute (slow, high health, flat per-hit armor reduction), the swarm (low health, low reward/escape damage, large groups). The intent's "optional special enemy" is skipped — four types already carry the variety the waves need.
3. **Armor** — a flat per-hit damage reduction (raw − armor, floored at zero), computed by one pure function in `data/enemy.ts` and applied by the CombatSystem at impact, so damage never goes negative and the result is observable. A blocked hit (zero dealt) shows its own marker and emits no `ENEMY_DAMAGED`.
4. **Waves** — eight waves: wave 1 the former test wave, one introduction wave per new type (waves 2–4), then four mixed waves with growing counts, shorter intervals, and multipliers. Explicit definitions in `data/waves.ts`, no formulas.
5. **Upgrade path** — two levels above the base (max level 3) for the Basic Tower; each entry carries a cost and the full stat values at that level. Values are placeholders, as the base values are (G36's convention).
6. **Upgrade mechanics** — a `GameStateManager` method, the same atomic transaction as the purchase: validate affordability, deduct, advance exactly one level, emit `CURRENCY_CHANGED` + `TOWER_UPGRADED`. Effective stats via one pure function `(config, level)` read by the Tower's configuration, so combat/targeting/range-circle use upgraded values unchanged.
7. **Upgrade UI** — the dock's information display (G42) grows into the upgrade panel: level, current stats, next-level cost with per-stat deltas, the Upgrade button with the G48 unaffordable convention (dimmed + padlock) and a "Max" indicator at max level. Level pips (small squares, one per level) mark the level on the battlefield below each tower.
8. **First-spawn banner** — the WaveManager tracks which types have spawned in this run and emits `ENEMY_TYPE_FIRST_SPAWNED` once per type; the scene shows a short "New enemy: <type>" banner under the HUD. The basic enemy (the starting type) gets no banner.
9. **Upgrade cost values (placeholders)** — level 2: 60 (damage 75, range 175, speed 1.2); level 3: 90 (damage 110, range 200, speed 1.5).
