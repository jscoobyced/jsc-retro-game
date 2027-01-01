---
name: game-testing
description: Test a Phaser 4 and TypeScript tower defense game through unit tests, gameplay-system tests, browser automation, and responsive mobile testing. Use when implementing features, fixing bugs, validating gameplay, or checking regressions.
---

# Game Testing

## Purpose

Ensure the tower defense game is reliable, playable, and stable across supported browsers and screen sizes.

Testing should verify both technical correctness and actual player experience.

The project uses:

- TypeScript for game code.
- Vitest for unit and integration tests.
- Playwright for browser-level and end-to-end tests.
- Phaser 4 for rendering and gameplay.

Use the testing tools already configured in the project. Do not replace or reconfigure the test stack without a clear reason.

## 1. Testing Principles

- Test gameplay rules independently from rendering whenever possible.
- Test important player interactions through the browser.
- Test edge cases, not just successful scenarios.
- Keep tests deterministic and repeatable.
- Avoid unnecessary mocking of core gameplay logic.
- Test bug fixes with regression tests.
- Do not claim a feature works without verifying it.
- Prefer meaningful tests over large numbers of trivial assertions.

Every important gameplay mechanic should have a clear way to verify its expected behavior.

## 2. Testing Layers

Use four complementary testing layers.

### Unit tests

Test individual functions and isolated systems.

Examples:

- Damage calculations.
- Tower attack cooldowns.
- Enemy health.
- Target selection.
- Range calculations.
- Currency calculations.
- Upgrade costs.
- Wave configuration.
- Placement validation.

Unit tests should be fast and independent of Phaser rendering wherever possible.

### Integration tests

Test interactions between gameplay systems.

Examples:

- Towers acquire targets and deal damage.
- Enemies move along paths.
- Defeated enemies award currency.
- Enemy leaks reduce player health.
- Wave completion triggers the next wave.
- Upgrades affect tower statistics.
- Selling a tower refunds the correct amount.

Test actual system interactions rather than duplicating their logic inside test code.

### Browser tests

Use Playwright to verify that the actual game works in a browser.

Examples:

- The game loads.
- The main menu appears.
- A game can be started.
- The player can select a tower.
- Tower placement works.
- UI buttons respond to clicks.
- Pause and resume work.
- Game over and victory screens render correctly.

### Manual device checks

Automated tests cannot fully reproduce every mobile browser and device condition.

Perform manual checks on representative mobile devices when practical, especially for:

- Touch accuracy.
- Browser viewport behavior.
- Orientation changes.
- Performance.
- Audio behavior.
- Safe areas.
- Unexpected browser interface interactions.

## 3. Unit Testing with Vitest

Use Vitest for isolated gameplay logic.

Prefer pure functions and small modules that can be tested without creating a Phaser game instance.

Example:

```ts
import { describe, expect, it } from 'vitest';
import { calculateDamage } from '../combat/damage';

describe('calculateDamage', () => {
  it('applies normal damage', () => {
    expect(calculateDamage(20, 0)).toBe(20);
  });

  it('applies armor reduction', () => {
    expect(calculateDamage(20, 5)).toBe(15);
  });

  it('never returns negative damage', () => {
    expect(calculateDamage(5, 10)).toBe(0);
  });
});
```

Adapt examples to the actual project API. Do not introduce example functions solely to make tests compile.

### Important unit test categories

**Combat**

- Damage calculations.
- Armor and resistance.
- Critical hits, if supported.
- Damage modifiers.
- Status effects.
- Damage boundaries.

**Targeting**

- First enemy.
- Last enemy.
- Strongest enemy.
- Weakest enemy.
- Nearest enemy.
- No available targets.
- Enemies outside attack range.

**Economy**

- Starting currency.
- Tower purchase cost.
- Insufficient funds.
- Upgrade cost.
- Selling refund.
- Enemy rewards.
- Currency cannot become negative unless explicitly intended.

**Placement**

- Valid locations.
- Invalid locations.
- Path restrictions.
- Occupied locations.
- Map boundaries.
- Insufficient currency.
- Placement confirmation.

**Waves**

- Correct enemy counts.
- Correct enemy types.
- Spawn intervals.
- Wave completion.
- Final wave behavior.
- Invalid or missing configuration handling.

**Progression**

- Upgrade levels.
- Maximum upgrade level.
- Unlock conditions, if supported.
- Victory and defeat conditions.

## 4. Integration Testing

Test important gameplay flows across multiple systems.

Examples:

### Tower combat

Verify that:

1. A tower is placed.
2. An enemy enters its range.
3. The tower acquires the enemy.
4. An attack occurs.
5. The enemy loses health.
6. The enemy is removed when defeated.
7. The player receives the appropriate reward.

### Enemy leak

Verify that:

1. An enemy reaches the end of its path.
2. It is removed from active gameplay.
3. Player health decreases.
4. The enemy does not award a kill reward.
5. Defeat triggers when health reaches the defeat threshold.

### Tower upgrade

Verify that:

1. The player selects an existing tower.
2. The upgrade is affordable.
3. Currency is deducted.
4. Tower statistics change correctly.
5. The tower's combat behavior reflects the new statistics.

### Wave progression

Verify that:

1. A wave starts.
2. Enemies spawn according to configuration.
3. The wave does not finish while relevant enemies remain.
4. The next wave becomes available when the current wave is complete.
5. Victory triggers after the final wave is completed, if the game uses a fixed final wave.

Keep integration tests focused. Do not turn every test into a full game simulation.

## 5. Deterministic Gameplay Tests

Gameplay tests must produce repeatable results.

Avoid relying on uncontrolled:

- Random numbers.
- Real-time delays.
- Browser timing.
- Unpredictable enemy behavior.
- External network resources.

When randomness is part of gameplay:

- Inject or control the random-number generator.
- Use fixed seeds where appropriate.
- Verify expected behavior with known inputs.

When time affects gameplay:

- Prefer controllable clocks or explicit time steps.
- Avoid arbitrary sleep calls.
- Advance simulated time deliberately in tests.

Do not make tests depend on exact animation timing unless animation timing is what is being tested.

## 6. Phaser Testing Strategy

Avoid creating a full Phaser renderer for every unit test.

Separate game rules from Phaser-specific objects.

Prefer testing:

- Pure calculation functions.
- Data models.
- Gameplay systems.
- State transitions.

Use Phaser mocks or lightweight test doubles only where necessary.

When a test requires actual Phaser behavior, use a suitable browser environment rather than pretending a mocked object verifies rendering.

Be careful with:

- Scene lifecycle.
- Timers.
- Event listeners.
- Physics initialization.
- Game object destruction.
- Cleanup between tests.

Ensure tests do not leave active timers, listeners, or game instances behind.

## 7. Browser Testing with Playwright

Use Playwright for real browser interaction.

Playwright and the Chromium builds are preinstalled in this environment. Never install or download Playwright or a browser (no `playwright install`, no adding the package); use the installed version and the builds at `/ms-playwright` (`PLAYWRIGHT_BROWSERS_PATH=/ms-playwright`). If the browser can't be found or launched, don't install: check the installed Playwright version, the chromium revision it expects (the local `playwright-core`'s `browsers.json`), and `ls /ms-playwright` (both the `chromium-*` and the `chromium_headless_shell-*` builds). If that still fails, stop and report the details to the user.

Test the application using the configured development or preview server.

Important checks:

### Loading

- The application loads successfully.
- The Phaser canvas is present.
- No fatal JavaScript errors occur.
- Required assets load.
- The initial screen is correct.

### Main gameplay

- Start a game.
- Select a tower.
- Place a tower.
- Select an existing tower.
- Upgrade a tower.
- Start or advance a wave.
- Pause and resume.
- Reach a game-over or victory state where practical.

### Browser stability

- No uncaught page errors.
- No unexpected failed asset requests.
- No persistent loading screen.
- No broken UI after resizing.
- No unexpected page scrolling that interferes with gameplay.

Capture screenshots when they help diagnose visual regressions.

## 8. Mobile Browser Testing

Mobile compatibility is a primary requirement.

Use Playwright device emulation where available.

Test representative configurations:

- Narrow portrait phone.
- Larger portrait phone.
- Landscape phone.
- Tablet-sized viewport.
- Desktop browser.

Verify:

- The game fits the viewport.
- UI elements are not clipped.
- Touch interactions work.
- Buttons are large enough.
- The battlefield remains visible.
- Panels do not overlap important controls.
- Orientation changes do not break the game.
- The browser page does not scroll unexpectedly.
- Safe-area spacing is respected where implemented.

Do not treat desktop mouse testing as proof that touch input works.

## 9. Visual Regression Checks

Use screenshots for important screens and layouts.

Recommended checkpoints:

- Main menu.
- Active gameplay.
- Tower selection.
- Tower upgrade panel.
- Pause menu.
- Game over.
- Victory.
- Portrait layout.
- Landscape layout.

When comparing screenshots:

- Keep viewport dimensions consistent.
- Use predictable game state.
- Control randomness.
- Avoid capturing during transitional animations.
- Account for intentional visual changes.

Do not update screenshot baselines simply to make a failing test pass.

Investigate unexpected differences first.

## 10. Performance and Stability Checks

Test for problems that may appear during longer gameplay sessions.

Check:

- Frame rate remains reasonably stable.
- Enemy movement does not slow as waves progress.
- Destroyed game objects are cleaned up.
- Timers do not accumulate.
- Event listeners do not accumulate.
- Projectile counts remain controlled.
- UI updates do not create excessive objects.
- No repeated console errors appear.

Test scenarios with larger enemy counts and many simultaneous projectiles.

Do not optimize based on assumptions. Identify measurable bottlenecks first.

## 11. Bug Reproduction and Regression Tests

When fixing a bug:

1. Understand the reported behavior.
2. Reproduce the issue.
3. Identify the responsible system.
4. Write a regression test when practical.
5. Fix the underlying cause.
6. Run the new test.
7. Run related tests.
8. Verify the behavior in the browser if it affects player experience.

Do not hide bugs by weakening assertions or skipping failing tests.

If a test must be skipped, explain why and document the limitation.

## 12. Test Data and Fixtures

Use small, reusable test fixtures.

Examples:

- Basic tower configuration.
- Basic enemy configuration.
- Sample wave configuration.
- Test map.
- Fixed random seed.
- Initial player state.

Keep test data representative of the actual game configuration.

Avoid copying large production configuration objects into many tests.

Prefer shared fixtures that can be updated in one place.

## 13. Test Organization

Use a structure that matches the existing project conventions.

A possible organization:

```text
src/
  game/
    systems/
      combat/
        damage.ts
        damage.test.ts
      targeting/
        targeting.ts
        targeting.test.ts
    economy/
      economy.ts
      economy.test.ts

tests/
  integration/
    tower-combat.test.ts
    wave-progression.test.ts
    economy-flow.test.ts

  e2e/
    main-menu.spec.ts
    gameplay.spec.ts
    mobile-layout.spec.ts
```

Keep tests close to the code they verify when that improves discoverability.

Do not reorganize the entire project just to match this example.

## 14. Running Tests

Use the scripts already defined in `package.json`.

Common commands may include:

```bash
pnpm test
pnpm test:watch
pnpm build
pnpm test:e2e
```

These are examples, not assumptions. Inspect the actual project scripts before running commands.

At minimum, run:

- Relevant unit tests.
- Relevant integration tests.
- TypeScript checks.
- Production build.

Run browser tests when the change affects browser behavior, UI, input, rendering, or complete gameplay flows.

Do not report a test as passing unless it actually completed successfully.

## 15. Common Testing Mistakes

Avoid:

- Testing only the happy path.
- Testing rendering through pure unit tests.
- Mocking all gameplay behavior.
- Using arbitrary sleep calls.
- Depending on uncontrolled randomness.
- Writing brittle tests tied to implementation details.
- Ignoring mobile viewports.
- Treating a successful build as proof of a working game.
- Updating visual baselines without investigating changes.
- Leaving failing tests unresolved.
- Claiming browser compatibility without browser testing.

## 16. Agent Workflow

Whenever implementing a feature or fixing a bug:

1. Read `AGENTS.md` and relevant skills.
2. Inspect the existing implementation.
3. Identify expected behavior and edge cases.
4. Choose the appropriate testing layer.
5. Add or update tests.
6. Implement the change.
7. Run relevant tests.
8. Run TypeScript checks and production build.
9. Run Playwright checks when relevant.
10. Review failures and fix regressions.
11. Summarize what was tested and what was not tested.

Keep tests focused on observable behavior and meaningful game rules.

## Definition of Done

A feature is complete when:

- Its expected behavior is clearly defined.
- Important edge cases are covered.
- Relevant unit or integration tests pass.
- Browser behavior is verified when relevant.
- Mobile interaction is checked when relevant.
- No new console errors or obvious regressions are introduced.
- TypeScript checks pass.
- The production build succeeds.
- Any remaining testing limitations are clearly reported.
