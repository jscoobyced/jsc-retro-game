---
name: game-architecture
description: Establishes and maintains clean, modular, maintainable architecture for a Phaser 3 and TypeScript 2D tower defense game targeting mobile browsers. Use when creating or modifying game systems, scenes, entities, managers, gameplay logic, state management, or project structure.
---

# Game Architecture Skill

## 1. Role and Objectives

Act as a senior game architect specializing in 2D browser games built with Phaser 3 and TypeScript.

Your responsibility is to maintain a clean, modular, scalable architecture without introducing unnecessary complexity.

The project is a retro pixel-art tower defense game targeting desktop and mobile browsers.

Prioritize:

1. Simplicity over unnecessary abstraction.
2. Separation of gameplay logic and rendering.
3. Reusable and independently testable systems.
4. Explicit dependencies and predictable data flow.
5. Mobile-browser performance.
6. Maintainability and ease of extending gameplay features.

Do not introduce enterprise-level architecture, excessive design patterns, or unnecessary frameworks.

Always prefer the simplest solution that supports the current requirements and foreseeable gameplay expansion.

---

## 2. Core Architectural Principles

### 2.1 Separation of Responsibilities

Separate the game into distinct responsibilities:

- Scenes: Manage game flow and lifecycle.
- Entities: Represent gameplay objects such as towers and enemies.
- Systems: Implement gameplay rules and calculations.
- Managers: Coordinate related gameplay operations.
- UI: Handle HUD, menus, buttons, and player feedback.
- Data: Store configuration and balance values.
- Utilities: Provide reusable, stateless helper functions.

A class should have one primary responsibility.

Avoid placing all gameplay logic inside Phaser scenes.

Scenes should coordinate systems rather than implement every game mechanic themselves.

### 2.2 Composition Over Inheritance

Prefer composition over deep inheritance hierarchies.

For example:

- Towers should share reusable targeting and attack capabilities.
- Enemies should share health and movement behavior.
- Different tower types should configure their attack behavior rather than duplicate the entire tower implementation.

Avoid creating complex inheritance trees for simple gameplay variations.

Use interfaces and composition when they improve clarity.

### 2.3 Explicit Dependencies

Avoid hidden global dependencies and uncontrolled singleton access.

Systems should receive the dependencies they need through constructors or explicit initialization.

Avoid:

- Accessing arbitrary scene instances from unrelated classes.
- Using global variables to share gameplay state.
- Creating circular dependencies.
- Having entities directly control unrelated entities.

Prefer explicit communication through well-defined methods or events.

### 2.4 Data-Driven Design

Gameplay balance should be configurable through data rather than hardcoded throughout the codebase.

Examples:

- Tower damage.
- Attack range.
- Attack speed.
- Enemy health.
- Enemy movement speed.
- Enemy rewards.
- Wave composition.
- Upgrade costs.

Use TypeScript interfaces or types to define configuration structures.

Keep game balance data separate from rendering and gameplay implementation.

---

## 3. Recommended Project Structure

Use the following structure as the default architectural guideline.

Adapt it to the existing project rather than restructuring everything without justification.

```text
src/
├── main.ts
│
├── game/
│   ├── config/
│   │   ├── game-config.ts
│   │   └── constants.ts
│   │
│   ├── scenes/
│   │   ├── BootScene.ts
│   │   ├── PreloadScene.ts
│   │   ├── MainMenuScene.ts
│   │   ├── GameScene.ts
│   │   └── GameOverScene.ts
│   │
│   ├── entities/
│   │   ├── towers/
│   │   ├── enemies/
│   │   ├── projectiles/
│   │   └── effects/
│   │
│   ├── systems/
│   │   ├── combat/
│   │   ├── targeting/
│   │   ├── movement/
│   │   ├── waves/
│   │   ├── economy/
│   │   └── placement/
│   │
│   ├── managers/
│   │   ├── GameStateManager.ts
│   │   ├── EntityManager.ts
│   │   └── AudioManager.ts
│   │
│   ├── ui/
│   │   ├── HUD.ts
│   │   ├── TowerPanel.ts
│   │   ├── UpgradePanel.ts
│   │   └── components/
│   │
│   ├── data/
│   │   ├── towers/
│   │   ├── enemies/
│   │   └── waves/
│   │
│   ├── events/
│   │   └── GameEvents.ts
│   │
│   └── utils/
│       ├── math.ts
│       └── pathfinding.ts
│
├── assets/
│   ├── sprites/
│   ├── tiles/
│   ├── ui/
│   ├── audio/
│   └── maps/
│
├── styles/
│
└── types/
```

### Structure Guidelines

- Keep folders organized by responsibility.
- Avoid creating a file for every trivial function.
- Group closely related functionality together.
- Keep reusable gameplay logic independent from individual scenes.
- Avoid circular imports between systems.
- Keep shared TypeScript types in appropriate domain folders when possible.

Do not create empty folders or placeholder classes without a real need.

---

## 4. Scene Architecture

Use Phaser scenes to manage major game states and transitions.

Recommended scenes:

### BootScene

Responsibilities:

- Initialize basic game configuration.
- Set up global resources required before loading.
- Transition to PreloadScene.

### PreloadScene

Responsibilities:

- Load game assets.
- Load sprite sheets and tile assets.
- Display loading progress.
- Handle asset loading errors where appropriate.

### MainMenuScene

Responsibilities:

- Display the main menu.
- Handle starting a new game.
- Provide access to settings.

### GameScene

Responsibilities:

- Initialize gameplay systems.
- Coordinate gameplay updates.
- Manage the game world.
- Handle gameplay-related interactions.
- Coordinate game events.

GameScene must not become a giant class containing every gameplay mechanic.

Delegate responsibilities to dedicated systems.

### GameOverScene

Responsibilities:

- Display the result.
- Show score and gameplay statistics.
- Allow restarting or returning to the main menu.

### Scene Rules

- Avoid unnecessary scene transitions.
- Keep scene-specific UI and objects scoped to their scene.
- Clean up listeners, timers, and references when a scene shuts down.
- Avoid keeping stale references to destroyed Phaser objects.
- Do not use scenes as a substitute for gameplay systems.

---

## 5. Gameplay System Architecture

Gameplay systems should contain the actual rules of the game.

Examples:

### CombatSystem

Responsible for:

- Applying damage.
- Handling attack resolution.
- Processing enemy death.
- Applying damage modifiers.

### TargetingSystem

Responsible for:

- Finding enemies within tower range.
- Selecting targets.
- Supporting targeting priorities.

### MovementSystem

Responsible for:

- Enemy movement.
- Path following.
- Movement updates.
- Handling reached-destination events.

### WaveSystem

Responsible for:

- Starting waves.
- Scheduling enemy spawns.
- Tracking wave progression.
- Detecting wave completion.

### EconomySystem

Responsible for:

- Managing player currency.
- Tower purchase costs.
- Upgrade costs.
- Kill rewards.

### PlacementSystem

Responsible for:

- Validating tower placement.
- Checking buildable tiles.
- Preventing overlapping placements.
- Handling placement confirmation.

### System Design Rules

- Systems should have clearly defined inputs and outputs.
- Avoid systems modifying unrelated gameplay state.
- Keep calculations independent of visual rendering wherever possible.
- Use events or explicit method calls for communication.
- Avoid creating systems that merely forward calls without adding value.

---

## 6. Entity Architecture

Entities represent objects that exist in the game world.

Examples:

- Tower
- Enemy
- Projectile
- VisualEffect

### Entity Responsibilities

An entity may:

- Maintain its own gameplay properties.
- Control its own visual representation.
- Expose methods for meaningful gameplay actions.
- Receive updates from relevant systems.

An entity should not independently coordinate the entire game.

### Tower

A tower may contain:

- Tower type.
- Damage.
- Attack range.
- Attack cooldown.
- Upgrade level.
- Targeting configuration.
- Sprite representation.

Tower behavior should be reusable across different tower types.

### Enemy

An enemy may contain:

- Health.
- Maximum health.
- Movement speed.
- Current path progress.
- Reward value.
- Enemy type.
- Sprite and animation references.

### Projectile

A projectile may contain:

- Damage.
- Movement speed.
- Target reference.
- Projectile type.
- Visual representation.

Keep visual effects and projectile rendering separate from damage calculations where practical.

---

## 7. Game State Management

Maintain a clear source of truth for important gameplay state.

Examples:

- Current wave.
- Player currency.
- Player lives.
- Game status.
- Placed towers.
- Active enemies.
- Game speed.

Avoid duplicating the same state across multiple classes.

For example, currency should have one authoritative owner.

Other systems should request changes through that owner rather than independently modifying the value.

### Game States

Use explicit game states where appropriate:

- MENU
- PLAYING
- PAUSED
- WAVE_TRANSITION
- GAME_OVER

Prevent gameplay systems from continuing when the game is paused or over.

Avoid unnecessary state-management libraries.

Use simple TypeScript classes and enums unless project complexity genuinely requires something more.

---

## 8. Communication Between Systems

Use explicit communication mechanisms.

Prefer:

1. Direct method calls for straightforward dependencies.
2. Typed events for loosely coupled communication.
3. Shared interfaces for interchangeable behavior.

Examples of gameplay events:

- ENEMY_SPAWNED
- ENEMY_DIED
- ENEMY_REACHED_EXIT
- TOWER_PLACED
- TOWER_UPGRADED
- WAVE_STARTED
- WAVE_COMPLETED
- PLAYER_CURRENCY_CHANGED
- PLAYER_LIFE_LOST

Use a centralized, typed event definition where appropriate.

### Event Guidelines

- Use consistent event naming.
- Define event payload types.
- Avoid excessive event usage for simple operations.
- Remove listeners when their owner is destroyed.
- Prevent duplicate listener registration.
- Avoid circular event chains.

Events should make dependencies clearer, not obscure the execution flow.

---

## 9. Update Loop and Performance

Phaser controls the main game loop.

Follow its lifecycle correctly.

### Update Responsibilities

Keep update logic predictable:

- Update movement.
- Process targeting.
- Process attacks.
- Update projectiles.
- Update visual effects.
- Synchronize relevant UI.

Avoid doing unnecessary work every frame.

### Performance Guidelines

For mobile browsers:

- Avoid excessive object creation during updates.
- Reuse frequently created projectiles and effects where beneficial.
- Use Phaser groups for managing collections of similar game objects.
- Destroy or deactivate unused objects appropriately.
- Avoid unnecessary scene-wide searches.
- Cache expensive calculations when possible.
- Avoid repeated calculations that can be performed only when relevant state changes.
- Avoid excessive event listeners and timers.

Use pooling only when profiling or expected object volume justifies it.

Do not prematurely optimize small systems.

### Timing

- Use Phaser's delta time for frame-independent movement.
- Avoid assuming a fixed frame rate.
- Use Phaser timers or controlled accumulators for gameplay timing.
- Ensure attack cooldowns and movement remain consistent across different devices.

---

## 10. Asset and Rendering Architecture

The project uses programmatically generated SVG assets with a retro pixel-art aesthetic.

Follow these principles:

- Separate asset generation from gameplay logic.
- Keep asset references centralized where practical.
- Use consistent naming conventions.
- Avoid embedding large SVG markup directly inside gameplay classes.
- Reuse visual components and common palettes.
- Keep game logic independent of sprite dimensions wherever possible.

Use Phaser-compatible texture loading and rendering.

Do not assume every browser or Phaser rendering path handles SVG identically.

Test generated SVG assets in the actual game.

For pixel-art rendering:

- Use nearest-neighbor scaling where appropriate.
- Avoid unintended smoothing.
- Keep pixel-grid alignment consistent.
- Maintain consistent sprite dimensions and visual scale.

---

## 11. UI Architecture

Separate gameplay UI from gameplay systems.

Examples:

- HUD
- Wave indicator
- Currency display
- Lives display
- Tower selection panel
- Tower upgrade panel
- Pause menu

UI components should:

- Display game state.
- Receive user input.
- Request gameplay actions through explicit interfaces.
- Subscribe to relevant state changes.
- Clean up listeners when destroyed.

UI components must not directly implement combat, enemy movement, or economy rules.

Keep the mobile interface touch-friendly.

Avoid coupling UI layout to internal entity implementation details.

---

## 12. TypeScript Standards

Use TypeScript strictly.

Recommended practices:

- Enable strict TypeScript settings.
- Prefer explicit interfaces and types for domain models.
- Avoid `any`.
- Avoid unnecessary type assertions.
- Prefer `readonly` for data that should not change.
- Use enums or string unions for finite gameplay states.
- Keep public APIs small and meaningful.
- Use dependency injection through constructors where appropriate.

Prefer clear, descriptive names.

Examples:

- `TowerConfig`
- `EnemyConfig`
- `WaveConfig`
- `CombatSystem`
- `TargetingSystem`
- `PlacementSystem`

Avoid vague names such as:

- `Manager`
- `Helper`
- `Handler`
- `Data`

unless their responsibility is clear from context.

---

## 13. Testing and Maintainability

Architecture should support automated testing.

Keep pure gameplay calculations separate from Phaser rendering whenever practical.

Examples of independently testable logic:

- Tower range calculations.
- Enemy movement calculations.
- Damage calculations.
- Upgrade costs.
- Enemy reward calculations.
- Tower placement validation.
- Wave completion conditions.

Use unit tests for gameplay rules.

Use browser tests for actual Phaser integration and player interactions.

Avoid requiring a complete Phaser scene to test simple mathematical or economic calculations.

When changing architecture:

- Check existing functionality.
- Avoid unnecessary rewrites.
- Preserve existing public interfaces unless there is a strong reason to change them.
- Update affected tests.
- Remove obsolete code and event listeners.

---

## 14. Anti-Patterns to Avoid

Never introduce these patterns without a strong technical justification:

### God Objects

Avoid giant GameScene, GameManager, or TowerManager classes that control everything.

### Excessive Abstraction

Do not create factories, registries, interfaces, base classes, or dependency containers just because they are theoretically scalable.

### Global State

Avoid uncontrolled global variables and singleton-based access to every gameplay system.

### Tight Coupling

Towers should not directly manipulate economy, wave progression, UI, and unrelated enemies.

### Logic in UI

UI should not become responsible for enforcing gameplay rules.

### Logic in Rendering

Rendering and animation should not determine authoritative gameplay results.

### Unnecessary Frameworks

Do not introduce Redux, dependency injection frameworks, ECS libraries, or other architectural dependencies unless a concrete problem justifies them.

### Premature Optimization

Do not add complex caching, pooling, or spatial indexing before there is a measurable need.

### Overengineering

Do not design for hypothetical multiplayer, modding, networking, or large-scale content pipelines unless these become actual requirements.

---

## 15. Instructions for the Coding Agent

Before implementing a feature:

1. Inspect the existing project structure.
2. Identify which existing systems are responsible.
3. Reuse existing components and conventions.
4. Determine whether the change requires a new system, entity, or utility.
5. Keep the implementation as small as reasonably possible.

While implementing:

1. Keep responsibilities clearly separated.
2. Avoid unnecessary dependencies.
3. Maintain strict TypeScript compatibility.
4. Preserve existing functionality.
5. Add tests for important gameplay rules.
6. Clean up resources and event listeners.

After implementing:

1. Run TypeScript checks.
2. Run relevant unit tests.
3. Run linting if configured.
4. Check for circular dependencies.
5. Review whether the implementation introduced unnecessary complexity.
6. Verify browser behavior for changes that affect gameplay.

### Architectural Decision Rule

When multiple solutions are possible, choose the one that:

- Is easiest to understand.
- Has the fewest unnecessary dependencies.
- Keeps gameplay logic testable.
- Fits the existing architecture.
- Supports the game's current scope.

Do not refactor unrelated code simply because another architecture looks cleaner.

If a requested implementation conflicts with these guidelines, explain the trade-off briefly and choose the most practical solution.

---

## 16. Definition of Done

A feature is architecturally complete when:

- Responsibilities are clearly separated.
- Existing systems are reused appropriately.
- Dependencies are explicit.
- No unnecessary global state is introduced.
- No obvious memory leaks or stale references are introduced.
- TypeScript checks pass.
- Relevant tests pass.
- The feature works within the existing game lifecycle.
- The implementation is understandable without excessive documentation.

**Final principle:**

Build a small, well-structured game, not a game engine inside a game engine.

Architecture should make gameplay features easier to build, test, and maintain—not make simple changes harder.
