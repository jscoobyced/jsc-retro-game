---
name: code-review
description: Review TypeScript, Phaser 3, and browser-game code for correctness, architecture, gameplay bugs, performance, mobile compatibility, security, and maintainability. Use after implementing features, fixing bugs, refactoring, or before considering work complete.
---

# Code Review

## Purpose

Review changes to the retro pixel-art tower defense game and identify problems before they reach the player.

The project uses:

- TypeScript.
- Phaser 3.
- Vite.
- Vitest.
- Playwright.
- SVG-based pixel-art assets.

Reviews must prioritize correctness, stability, gameplay behavior, and maintainability.

Do not make changes simply to satisfy personal stylistic preferences.

A good review identifies actionable problems, explains their impact, and recommends an appropriate fix.

## 1. Review Principles

Follow these principles:

- Correctness comes before style.
- Identify actual bugs, not hypothetical concerns without a credible failure scenario.
- Review the full effect of a change, not just the modified lines.
- Respect existing project architecture and conventions.
- Prefer small, focused fixes.
- Avoid unnecessary refactoring.
- Verify assumptions against the installed Phaser version and actual project code.
- Do not claim something is tested unless it was tested.
- Do not silently change intended game design behavior.

Every finding should explain:

1. What is wrong.
2. Why it matters.
3. When or how it can happen.
4. What should be changed.

## 2. Review Priority Levels

Classify findings by severity.

### Critical

Problems that prevent the game from running or cause severe data or gameplay corruption.

Examples:

- Application cannot start.
- Gameplay state becomes irrecoverably corrupted.
- A critical game system consistently crashes.
- A serious security vulnerability is introduced.

### High

Major problems that significantly affect gameplay or reliability.

Examples:

- Towers cannot attack enemies under normal conditions.
- Currency can be exploited or incorrectly calculated.
- Waves fail to progress.
- Enemies stop moving.
- Mobile input is fundamentally broken.
- Game over or victory conditions fail.

### Medium

Noticeable problems with limited scope or workarounds.

Examples:

- Certain upgrades calculate incorrect statistics.
- UI state becomes stale.
- Some tower targeting modes behave incorrectly.
- Objects are not cleaned up in specific scenarios.
- Responsive layout breaks at particular viewport sizes.

### Low

Minor issues that do not substantially affect functionality.

Examples:

- Minor visual inconsistencies.
- Small maintainability concerns.
- Nonessential duplicated logic.
- Inconsistent naming that causes confusion.

Do not inflate severity to make findings appear more important.

## 3. Architecture Review

Check whether new code respects the project's architecture.

Review responsibilities across:

- Scenes.
- Entities.
- Gameplay systems.
- Managers.
- UI components.
- Data and configuration.
- Events.
- Utilities.

Look for:

- Gameplay rules embedded unnecessarily in scene classes.
- UI components directly modifying unrelated game systems.
- Circular dependencies.
- Excessive coupling.
- Large classes with unrelated responsibilities.
- Duplicate sources of truth.
- Unnecessary inheritance.
- Unclear ownership of game objects.

Prefer composition and focused modules.

Do not introduce additional abstractions unless they solve a real problem.

### Dependency direction

Check that dependencies remain understandable.

For example:

- UI communicates with gameplay through defined interfaces or events.
- Gameplay systems do not depend on visual presentation unnecessarily.
- Data configuration does not depend on scene instances.
- Utility functions remain independent of Phaser when possible.

## 4. TypeScript Review

Check for:

- Correct type definitions.
- Avoidable use of `any`.
- Unsafe type assertions.
- Incorrect nullable assumptions.
- Missing handling of optional values.
- Inconsistent interfaces.
- Unnecessary type duplication.
- Incorrect event payload types.
- Unclear ownership of mutable data.

Prefer explicit types for important game systems and public interfaces.

Avoid adding complex generics when a simple interface is sufficient.

Check that the implementation matches the actual types exposed by the installed Phaser version.

Use Context7 or the installed library's type definitions when Phaser API behavior is uncertain.

Do not assume that an API exists because it appears in an example for another Phaser version.

## 5. Gameplay Logic Review

Gameplay correctness is a primary review priority.

### Combat

Check:

- Damage is calculated correctly.
- Armor and resistance are applied consistently.
- Attack cooldowns behave correctly.
- Towers cannot attack invalid targets.
- Dead enemies cannot receive additional attacks.
- Damage does not continue after object destruction.
- Status effects are applied and removed correctly.

### Targeting

Check:

- Target selection follows the configured targeting mode.
- Enemies outside range are excluded.
- Missing targets are handled safely.
- Target references are updated when enemies are destroyed.
- Target selection remains correct when multiple enemies are present.

### Movement

Check:

- Enemy movement is independent of frame rate.
- Enemies follow the intended path.
- Path completion is detected correctly.
- Enemies cannot accidentally leak through map boundaries.
- Movement stops or is cleaned up when enemies are destroyed.

### Economy

Check:

- Currency is deducted exactly once.
- Rewards are granted exactly once.
- Insufficient funds are handled.
- Upgrade costs are correct.
- Selling refunds are correct.
- Currency cannot become invalid through unintended interactions.

### Waves

Check:

- Spawn counts are correct.
- Spawn intervals are respected.
- Wave completion waits for the correct conditions.
- Enemies are not spawned twice.
- Timers are cleaned up.
- Final-wave completion triggers the correct result.

### Placement

Check:

- Invalid locations are rejected.
- Occupied locations are rejected.
- Path restrictions are enforced.
- Currency is checked before purchase.
- Placement cannot be confirmed twice.
- Placement previews match actual placement rules.

## 6. Phaser Lifecycle and Resource Review

Phaser objects have lifecycles. Review their creation, use, and destruction carefully.

Look for:

- Timers that remain active after a scene ends.
- Event listeners that are never removed.
- Game objects that remain after destruction.
- References to destroyed objects.
- Duplicate event subscriptions.
- Repeated scene initialization.
- Incorrect scene shutdown behavior.
- Unnecessary object creation inside update loops.

Check that:

- Scene-owned resources are cleaned up appropriately.
- Repeated scene transitions do not accumulate resources.
- Timers and events do not trigger after their owner is destroyed.
- Destroyed enemies and projectiles are removed from relevant collections.
- Cleanup does not accidentally remove resources owned by another system.

Use Phaser lifecycle methods appropriately for the installed version.

## 7. Performance Review

The game must remain responsive on ordinary mobile devices.

Check for:

- Expensive calculations every frame.
- Repeated array allocations in hot paths.
- Unnecessary sorting of large collections.
- Repeated target searches without a good reason.
- Excessive event dispatching.
- Unnecessary UI redraws.
- Too many active particles.
- Unbounded projectile creation.
- Unnecessary texture duplication.
- Memory leaks.
- Excessive DOM operations.

Pay special attention to:

- Many enemies active simultaneously.
- Many towers searching for targets.
- Large numbers of projectiles.
- Long gameplay sessions.
- Repeated wave transitions.

Do not optimize blindly.

If performance is a concern:

1. Identify the likely bottleneck.
2. Measure it where practical.
3. Explain its impact.
4. Recommend the smallest effective improvement.

Avoid premature optimization that makes code harder to maintain.

## 8. Mobile and Browser Compatibility Review

Review the actual browser experience.

Check:

- Touch input works.
- Mouse input still works.
- UI hit areas are appropriate.
- Buttons do not trigger battlefield actions accidentally.
- Viewport resizing is handled.
- Portrait and landscape layouts remain usable.
- Browser page scrolling does not interfere with gameplay.
- Safe-area handling is respected where implemented.
- No essential interaction depends on hover.
- The game remains usable on narrow screens.

Check for assumptions about:

- Fixed screen dimensions.
- Desktop-only input.
- Browser-specific APIs.
- Unsupported CSS features.
- Audio autoplay restrictions.
- Asset loading paths.

Do not claim mobile compatibility based only on TypeScript compilation.

## 9. SVG and Pixel-Art Asset Review

The game's artwork is generated through code-authored SVG.

Review new or modified assets for:

- Consistent pixel grid.
- Consistent color palette.
- Clear silhouettes.
- Crisp rendering.
- Correct dimensions.
- Correct viewBox.
- Appropriate transparency.
- Consistent outline treatment.
- Visual readability at actual gameplay size.
- Consistent style with existing assets.

Look for:

- Accidental anti-aliasing.
- Fractional coordinates where pixel alignment matters.
- Unintended filters or gradients.
- Incorrect scaling.
- Excessively complex SVG markup.
- Duplicated asset definitions.
- Missing or broken asset references.

Check that asset changes do not unintentionally alter unrelated sprites.

Follow `pixel-art-svg` and the project's `docs/ART_BIBLE.md` when available.

## 10. UI and UX Review

Review interfaces against the mobile-first design requirements.

Check:

- Important gameplay information is visible.
- Text is readable.
- Touch targets are sufficiently large.
- Buttons have clear states.
- Panels do not obstruct essential gameplay.
- Unaffordable actions are communicated clearly.
- Selected objects are visually distinguishable.
- Feedback is provided after important actions.
- UI reflects actual game state.
- Responsive layouts work at supported viewport sizes.

Avoid subjective redesign suggestions unless they solve a specific usability problem.

Follow `game-ui-ux` for project-specific interface standards.

## 11. Testing and Regression Review

Check whether the changes include appropriate tests.

Ask:

- Are important gameplay rules covered?
- Are relevant edge cases tested?
- Are regression tests included for bug fixes?
- Are tests deterministic?
- Are browser interactions tested where necessary?
- Are mobile layouts tested when affected?
- Do existing tests still pass?

Run relevant checks when possible:

- Unit tests.
- Integration tests.
- TypeScript checks.
- Production build.
- Playwright browser tests.

Inspect actual command output.

If tests cannot be run, clearly state why.

Never:

- Delete a failing test simply to make the suite pass.
- Weaken assertions without justification.
- Skip tests without explaining the reason.
- Change visual baselines without investigating differences.
- Claim success based on an incomplete test run.

## 12. Security and Reliability

Although this is a browser game, basic security and reliability still matter.

Check:

- User-controlled strings are not inserted into HTML unsafely.
- External URLs and resources are handled carefully.
- No secrets or private credentials are committed.
- Debug code does not expose sensitive information.
- Unexpected inputs do not crash important game systems.
- Local storage data is validated before use, if persistence exists.
- External dependencies are not added unnecessarily.

Avoid introducing backend infrastructure or security complexity that the game does not need.

## 13. Scope and Maintainability

Review whether the implementation is appropriately sized for the feature.

Look for:

- Unnecessary new dependencies.
- Duplicate implementations.
- Overly generic frameworks.
- Unnecessary configuration layers.
- Large unrelated refactors.
- Dead code.
- Unused imports.
- Temporary debugging code.
- Misleading comments.
- Inconsistent naming.
- Hardcoded values that should be configuration.

Prefer a small, understandable solution.

Do not turn a simple tower defense game into a complex game engine.

## 14. Review Workflow

For every meaningful change:

1. Read `AGENTS.md`.
2. Read the relevant project skills.
3. Inspect the changed files.
4. Inspect related code and dependencies.
5. Understand the intended behavior.
6. Trace important gameplay and UI interactions.
7. Check edge cases and failure paths.
8. Review Phaser lifecycle and cleanup.
9. Check mobile and browser implications.
10. Inspect relevant tests.
11. Run appropriate verification commands.
12. Report findings clearly.
13. Fix confirmed issues when the task includes implementation and fixing them is within scope.
14. Re-run relevant tests after fixes.

Do not automatically rewrite code during a review-only task.

When asked to review only, report findings and recommendations without modifying files.

## 15. Review Output Format

Present review findings in priority order.

Use this structure:

### Summary

Briefly describe the overall state of the changes.

### Findings

For each finding, include:

- **Severity:** Critical, High, Medium, or Low.
- **Location:** File and relevant function or code section.
- **Problem:** What is wrong.
- **Impact:** Why it matters.
- **Recommendation:** How to fix it.

Include only actionable findings.

If there are no confirmed findings, say so clearly. Do not invent problems to fill the report.

### Verification

List:

- Tests executed.
- Build or type checks executed.
- Browser checks executed.
- Checks not performed and why.

### Overall Assessment

Choose one:

- **Approved:** No significant issues found.
- **Approved with minor issues:** Only low-priority issues remain.
- **Changes requested:** One or more meaningful issues need fixing.
- **Unable to verify:** Insufficient evidence to assess the change.

## 16. Common Review Mistakes

Avoid:

- Reporting personal style preferences as bugs.
- Recommending unnecessary abstractions.
- Reviewing only the diff without understanding surrounding code.
- Ignoring game design requirements.
- Assuming Phaser APIs from memory.
- Treating successful compilation as proof of correct gameplay.
- Ignoring mobile browser behavior.
- Suggesting large refactors for small issues.
- Repeating the same finding in multiple categories.
- Reporting speculative issues as confirmed defects.

## Definition of Done

A review is complete when:

- The changed code has been inspected.
- Related gameplay systems have been considered.
- Important edge cases have been considered.
- Lifecycle and cleanup have been reviewed.
- Mobile and browser implications have been considered.
- Relevant tests and build checks have been evaluated.
- Findings are prioritized and actionable.
- Unverified assumptions are clearly identified.
- The final assessment reflects the actual evidence.
