# Task: Initialize the Tower Defense Game Project

Set up the initial boilerplate for a browser-based retro pixel-art tower defense game. The game is named **JSC Tower Defense** (used in the main menu, `index.html` `<title>`, and the README).

## 1. Before Starting

First, inspect the current workspace.

- Read `AGENTS.md` if it exists.
- Inspect all existing project files.
- Read the relevant skills in `.opencode/skills/`.
- Check the installed Node.js and npm versions.
- Check whether Phaser, Vite, TypeScript, Vitest, and Playwright are already installed.
- Check the current Phaser version and use documentation appropriate to that version. Use Context7 when needed.

Do not overwrite existing work or configuration without inspecting it first.

If the workspace is empty, initialize the project from scratch.

## 2. Technology Stack

Use:

- TypeScript
- Phaser 4
- Vite
- Vitest
- Playwright

The game must run in modern desktop and mobile browsers.

Use pnpm: the existing project is already pinned to pnpm (`packageManager` in `package.json`).

Do not introduce unnecessary dependencies.

## 3. Project Architecture

Create a clean, modular project structure.

Use the architecture described in the `game-architecture` skill.

Suggested structure:

```text
src/
  main.ts
  styles/
    main.css

  game/
    config/
      game.config.ts

    scenes/
      BootScene.ts
      PreloadScene.ts
      MainMenuScene.ts
      GameScene.ts

    entities/
      Tower.ts
      Enemy.ts
      Projectile.ts

    systems/
      CombatSystem.ts
      TargetingSystem.ts
      MovementSystem.ts
      WaveSystem.ts
      EconomySystem.ts
      PlacementSystem.ts

    managers/
      GameStateManager.ts

    ui/
      HUD.ts
      TowerSelectionPanel.ts

    data/
      towers.ts
      enemies.ts
      waves.ts

    events/
      GameEvents.ts

    utils/
      constants.ts

tests/
  unit/

public/
  assets/
    sprites/
    maps/
    ui/

docs/
```

Adjust the structure when there is a clear architectural reason. Do not create empty abstractions that have no purpose yet.

## 4. Phaser Configuration

Configure Phaser for a responsive browser game.

Requirements:

- Use a suitable Phaser scale configuration.
- Support landscape only. In portrait viewports (e.g. a phone held vertically), show a "please rotate your device" prompt; do not rotate the viewport or canvas with CSS.
- Handle mobile browser resizing.
- Use pixel-art-friendly rendering settings.
- Avoid unnecessary smoothing of pixel-art assets.
- Configure background color.
- Keep gameplay scaling separate from UI layout where appropriate.
- Make the game canvas fit its parent container.
- Avoid unwanted page scrolling or selection during gameplay.
- Keep the application usable on touchscreens.

Follow the `phaser-typescript` and `game-ui-ux` skills.

## 5. Initial Scenes

Implement the following scenes:

### BootScene

- Initialize essential game configuration.
- Transition to PreloadScene.

### PreloadScene

- Prepare the asset-loading structure.
- For now, avoid requiring external artwork.
- Transition to MainMenuScene.

### MainMenuScene

- Display the game title: "JSC Tower Defense".
- Display a Play button.
- Use a simple retro-inspired visual style.
- Make the button work with both mouse and touch input.
- Transition to GameScene when pressed.

### GameScene

Create a minimal playable test environment.

It should include:

- A simple battlefield background.
- A visible path for enemies.
- A placeholder tower.
- A placeholder enemy.
- A basic HUD showing health, currency, and wave number.
- A pause button or basic pause interaction.

Use Phaser Graphics and simple shapes for initial placeholders.

Do not generate the full game mechanics yet.

## 6. Initial Visual Identity

Establish a basic retro pixel-art visual direction.

Use the `pixel-art-svg` skill.

For this initial boilerplate:

- Prefer simple Phaser Graphics or hand-authored SVG placeholders.
- Define a small reusable color palette.
- Use consistent outlines and visual proportions.
- Avoid external image-generation services.
- Do not download random placeholder assets.

Create `docs/ART_BIBLE.md` with:

- Initial color palette.
- Pixel grid guidelines.
- Outline and shading conventions.
- Sprite size conventions.
- Visual style principles.

Keep this document concise but useful for future asset creation.

## 7. Game State Foundation

Create a small, typed foundation for game state.

Define the initial state for:

- Player health.
- Currency.
- Current wave.
- Game status.
- Pause status.

Use a single clear source of truth.

Do not implement a complicated state-management framework.

Prepare typed game events where useful.

## 8. Code Quality

Follow these requirements:

- Strict TypeScript.
- Avoid `any`.
- Prefer composition over inheritance.
- Keep scenes focused on orchestration.
- Keep gameplay rules out of UI components.
- Use data-driven configuration where appropriate.
- Avoid unnecessary global variables.
- Clean up event listeners and timers.
- Avoid premature abstractions.
- Use clear names and small modules.

Follow `game-architecture`, `phaser-typescript`, and `code-review`.

## 9. Testing Setup

Configure Vitest and create a few initial tests.

At minimum, verify:

- Game configuration can be imported.
- Initial game state has the expected values.
- Basic state transitions work.
- Any implemented utility functions behave correctly.

Configure Playwright for browser testing.

Create an initial browser smoke test that verifies:

- The application loads.
- The Phaser canvas is visible.
- The main menu is displayed.
- The Play button starts the game.

Decided: configure Playwright and write the smoke test, but keep it out of `pnpm check`. It must be runnable manually via a `pnpm test:e2e` script. This container has no browser installed, so the test is expected to be skipped or fail gracefully here. Do not block the build or check pipeline on it. Wire it into CI/check only in a later task once it runs reliably.

Coverage: the harness enforces an 80% coverage floor on `src/**`. Keep unit tests on the logic (state, data, config, systems, utils). Exclude Phaser scene and UI files from the coverage floor via a documented `shortcut:` comment in the coverage config, following the existing `src/main.ts` exclusion pattern. Do not lower the floor and do not add a DOM test environment.

Follow the `game-testing` skill.

## 10. Developer Experience

Configure:

- Vite development server.
- TypeScript compiler.
- ESLint if appropriate.
- Formatting conventions.
- Vitest.
- Playwright.
- Useful npm scripts.

Include scripts for:

- Development.
- Production build.
- Type checking.
- Unit tests.
- Browser tests (`test:e2e`), manual only — not part of `pnpm check` (see section 9).

Create a useful `.gitignore`.

Replace README.md entirely — the current one is template boilerplate from the harness repo. The new one contains:

- Project overview (use the game title: JSC Tower Defense).
- Prerequisites.
- Installation instructions.
- Development instructions.
- Build instructions.
- Test instructions.
- Current project structure.

Do not add CI/CD infrastructure yet.

## 11. Verification

After implementation:

1. Install dependencies.
2. Run TypeScript checks.
3. Run unit tests.
4. Run the production build.
5. Start the development server.
6. Run the Playwright smoke test if the environment supports it.
7. Fix any errors introduced by the implementation.
8. Review the changes using the `code-review` skill.

Do not claim tests passed unless they actually ran successfully.

If browser automation cannot run, explain the limitation.

## 12. Scope Restrictions

This task is ONLY for project initialization and boilerplate.

Do not implement:

- Full tower combat.
- Enemy spawning systems.
- Wave progression.
- Tower upgrades.
- Economy balancing.
- Multiple tower types.
- Multiple enemy types.
- Campaign progression.
- Save systems.
- Sound effects.
- Full game menus.
- Wiring the e2e smoke test into `pnpm check` or CI (separate task, after it runs reliably in this environment).

These will be implemented in separate tasks after the foundation is verified.

## 13. Final Report

When finished, report:

1. What was created.
2. The final project structure.
3. Dependencies installed.
4. Important architectural decisions.
5. Commands to run the game locally.
6. Tests and checks executed, including their actual results.
7. Known limitations.
8. Recommended next implementation task.

The result should be a clean, working, minimal Phaser tower defense project foundation—not a half-implemented game.

## Decisions (Design stage)

- The spec is written for **Phaser 4**, per this intent. Four vendored game skills still say "Phaser 3"; the intent wins.
- The template quality rules (Q1–Q5) are reworded for a game; the ids are kept.
- No mockup comparison for this change (placeholder Graphics only); the decision is recorded under "Chosen design" in `docs/spec.md`.
- Initial state values (G12): health 100, currency 100, wave 1.
- Design resolution (A8): 960×540 (16:9), fit-scaled, letterboxed.
- The `design-system` skill was filled in for the first UI design stage.
