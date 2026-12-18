---
name: phaser-typescript
description: Provides Phaser 4 and TypeScript implementation standards for a 2D tower defense game targeting mobile browsers. Use when implementing Phaser scenes, game objects, sprites, animations, input, cameras, rendering, timers, physics, asset loading, or Phaser integrations.
---

# Phaser 4 + TypeScript Development Skill

## 1. Role and Objectives

Act as a senior Phaser 4 and TypeScript game developer.

Implement reliable, performant, maintainable 2D browser game functionality using Phaser 4.

The project is a retro pixel-art tower defense game targeting mobile browsers, with desktop browser support.

Prioritize:

1. Correct use of Phaser APIs.
2. Strict TypeScript compatibility.
3. Stable game lifecycle management.
4. Efficient rendering and updates.
5. Reliable mobile touch interaction.
6. Consistent pixel-art rendering.
7. Maintainable and reusable implementation.

Avoid unnecessary plugins, frameworks, and abstractions.

Always inspect the installed Phaser version and existing project configuration before implementing features. Do not assume that APIs from another Phaser version are compatible.

---

## 2. Phaser Documentation and API Usage

Use official Phaser documentation as the primary reference.

When uncertain about an API:

- Check the installed Phaser version.
- Consult the corresponding official documentation.
- Use Context7 when available to retrieve current documentation.
- Inspect existing project examples and TypeScript definitions.
- Verify method signatures and lifecycle behavior before implementation.

Official references:

- https://phaser.io/
- https://docs.phaser.io/
- https://github.com/phaserjs/phaser

Do not invent Phaser methods, properties, event names, or configuration options.

Avoid copying outdated Phaser 2 or Phaser 4 examples that do not match the installed version.

Prefer Phaser's built-in capabilities over custom implementations when appropriate.

---

## 3. TypeScript Standards

Use strict TypeScript.

### General Rules

- Avoid `any`.
- Prefer explicit types for public APIs.
- Use interfaces for structured configuration objects.
- Use `readonly` where appropriate.
- Prefer type narrowing over unsafe type assertions.
- Avoid unnecessary type casts.
- Keep classes focused and small.
- Use descriptive naming conventions.

### Phaser Types

Use Phaser-provided types whenever applicable.

Examples:

- `Phaser.Scene`
- `Phaser.GameObjects.Sprite`
- `Phaser.GameObjects.Image`
- `Phaser.GameObjects.Container`
- `Phaser.Input.Pointer`
- `Phaser.Cameras.Scene2D.Camera`
- `Phaser.Types.Scenes.SettingsConfig`

Avoid recreating types that Phaser already provides.

Use explicit domain types for game-specific concepts rather than overloading Phaser types.

### Null Safety

Phaser objects can be destroyed or become unavailable during scene transitions.

Always account for object lifecycle when retaining references.

Avoid assuming that a previously created game object is still active.

---

## 4. Scene Development

Use Phaser scenes for major game states and transitions.

Follow the architecture defined in the `game-architecture` skill.

### Scene Lifecycle

Understand and use Phaser scene lifecycle methods correctly:

- `init()`
- `preload()`
- `create()`
- `update()`

Responsibilities:

**init()**

- Receive scene initialization data.
- Set up simple scene-specific state.

**preload()**

- Load required assets.
- Register asset loading callbacks when necessary.

**create()**

- Create game objects.
- Initialize systems.
- Register input and event listeners.
- Set up cameras and world objects.

**update(time, delta)**

- Process frame-dependent updates.
- Delegate gameplay updates to relevant systems.

Avoid expensive initialization inside `update()`.

### Scene Management

- Use scene transitions deliberately.
- Avoid creating duplicate active scenes.
- Clean up scene-specific listeners.
- Avoid retaining destroyed scene references.
- Use scene lifecycle events when cleanup is necessary.

Do not use scene transitions for every small UI state change.

---

## 5. Game Objects and Rendering

Use appropriate Phaser game objects.

Examples:

- Sprite for animated game entities.
- Image for static images.
- Container for grouping related visual objects.
- Graphics for dynamically drawn shapes.
- Text for labels and simple UI.
- TileSprite for repeating textures where appropriate.

### Object Management

- Avoid creating unnecessary objects every frame.
- Reuse existing game objects when practical.
- Destroy objects when no longer needed.
- Use Phaser Groups for managing collections of similar objects.
- Keep references to objects that need frequent updates.
- Avoid repeated global searches for game objects.

### Containers

Use containers when objects genuinely need grouped positioning, visibility, or organization.

Avoid deeply nested containers without a clear reason.

Be aware that containers add transformation and rendering overhead.

---

## 6. Game Loop and Time Management

Phaser provides a main update loop.

Use the supplied `delta` value for frame-independent behavior.

### Movement

Do not assume a fixed frame rate.

Movement should be based on elapsed time rather than pixels per frame.

Conceptually:

`distance = speed * deltaTime`

Use consistent units throughout the project.

For example, define movement speed in pixels per second.

### Timers

Use Phaser's Clock and Timer Events for scene-specific timed behavior.

Examples:

- Enemy spawn intervals.
- Tower attack cooldowns.
- Temporary effects.
- Wave delays.

Avoid using unmanaged JavaScript intervals or timeouts for gameplay timing.

Ensure timers are paused, removed, or cleaned up appropriately.

### Game Speed

Support controlled game speed if required.

Avoid independently modifying timers and delta values in inconsistent ways.

Define a clear policy for pause and speed changes.

---

## 7. Input Handling

The game must work with both mouse and touch input.

Prioritize mobile touch interaction.

### Pointer Input

Prefer Phaser's pointer input system for interactions that should work across desktop and mobile.

Examples:

- Selecting towers.
- Placing towers.
- Selecting enemies.
- Opening upgrade panels.
- Interacting with buttons.
- Dragging UI elements.

Avoid implementing separate mouse and touch systems when a unified pointer interaction is sufficient.

### Input Guidelines

- Make interactive areas large enough for fingers.
- Avoid requiring pixel-perfect tapping.
- Prevent accidental interactions with underlying game objects.
- Handle pointer cancellation and interrupted gestures where appropriate.
- Avoid relying exclusively on hover states.
- Provide visual feedback for selected and pressed states.

### Tower Placement

Tower placement should support:

- Selecting a tower type.
- Displaying a placement preview.
- Showing valid and invalid placement states.
- Confirming placement.
- Cancelling placement.
- Handling insufficient currency.

Keep placement validation in the appropriate gameplay system, not inside input callbacks.

### Input Cleanup

Remove event listeners when their owning object or scene is destroyed.

Prevent duplicate event registrations when scenes are restarted.

---

## 8. Camera and Coordinate Systems

Use Phaser's camera system consistently.

Understand the difference between:

- World coordinates.
- Screen coordinates.
- Camera coordinates.
- UI coordinates.

### World Objects

World objects should follow the game camera.

Examples:

- Terrain.
- Towers.
- Enemies.
- Projectiles.
- World effects.

### UI Objects

UI should generally remain fixed relative to the screen.

Use an appropriate camera strategy, such as a dedicated UI camera or camera ignore functionality, when necessary.

Do not mix world coordinates and screen coordinates without explicit conversion.

### Mobile Scaling

Configure the game to work across different screen sizes and aspect ratios.

Consider:

- Portrait versus landscape orientation.
- Available viewport dimensions.
- Safe areas.
- UI positioning.
- Game world visibility.
- Touch accessibility.

Avoid hardcoding all layout positions using a single device resolution.

Use Phaser scale configuration and responsive layout calculations.

---

## 9. Pixel-Art Rendering

The game's visual identity is retro pixel art.

Preserve sharp pixel edges and consistent visual scaling.

### Rendering Rules

- Prefer nearest-neighbor texture filtering.
- Avoid unintended texture smoothing.
- Use integer scaling where practical.
- Keep sprite dimensions consistent.
- Align pixel-art elements to the intended pixel grid.
- Avoid unnecessary subpixel positioning.
- Use a consistent pixel density.

### Configuration

Configure Phaser's rendering settings appropriately.

Evaluate settings such as:

- `pixelArt`
- `antialias`
- `roundPixels`
- Scale mode
- Texture filtering

Verify the actual output in target browsers.

Do not assume that one rendering configuration works identically across every browser and device.

### SVG Assets

The project uses generated SVG assets.

Follow these rules:

- Keep SVG files external to gameplay implementation.
- Use predictable asset keys.
- Avoid unnecessarily complex SVG markup.
- Test SVG rendering in Phaser.
- Prefer converting frequently used graphics into reusable textures when beneficial.
- Avoid repeatedly parsing or generating SVG content during gameplay.

Remember that SVG is vector-based. Ensure the final rendered result retains the intended pixel-art appearance.

---

## 10. Animation

Use Phaser animation systems where appropriate.

Examples:

- Enemy movement animations.
- Tower attack animations.
- Projectile effects.
- Explosions.
- Selection animations.

### Animation Guidelines

- Reuse animation definitions.
- Use consistent frame rates.
- Avoid creating duplicate animations.
- Keep animation names descriptive.
- Handle animation completion events carefully.
- Avoid relying on animations to determine authoritative gameplay outcomes.

Gameplay state and visual animation should remain separate.

For example, an enemy dying should be a gameplay event first, followed by a death animation.

---

## 11. Physics and Collision

Use the simplest appropriate collision approach.

For a tower defense game, most interactions do not require a full physics simulation.

Prefer:

- Distance calculations for tower targeting.
- Grid-based checks for tower placement.
- Simple overlap checks for appropriate projectile interactions.
- Phaser Arcade Physics when actual collision or velocity simulation is useful.

Avoid adding physics complexity when simple mathematical calculations are sufficient.

If using Arcade Physics:

- Configure bodies appropriately.
- Avoid unnecessary physics bodies.
- Use collision groups or colliders deliberately.
- Clean up colliders when their owning objects are destroyed.
- Test behavior under different frame rates.

Do not mix manual movement and physics-driven movement without a clear ownership model.

---

## 12. Asset Loading and Management

Use predictable asset keys and centralized asset references where practical.

Examples:

- `tower-basic`
- `tower-archer`
- `enemy-slime`
- `enemy-goblin`
- `projectile-arrow`
- `effect-explosion`

### Loading Rules

- Load assets before their first use.
- Avoid duplicate loading.
- Handle missing or invalid assets.
- Use sprite sheets for appropriate animated assets.
- Keep asset paths organized.
- Avoid embedding large assets directly in TypeScript files.

### Asset Performance

- Avoid unnecessary texture duplication.
- Reuse textures between entities.
- Use atlases when asset count and loading overhead justify them.
- Avoid excessive large textures.
- Consider mobile memory limitations.

Do not introduce a complicated asset pipeline without a concrete need.

---

## 13. Performance Optimization

Target smooth gameplay on typical mobile browsers.

### Rendering

- Minimize unnecessary draw calls where practical.
- Reuse textures.
- Avoid excessive transparent overlays.
- Keep particle counts reasonable.
- Avoid unnecessarily large render targets.
- Avoid creating excessive Graphics objects.

### Gameplay Updates

- Avoid repeatedly calculating expensive targeting logic when nothing relevant has changed.
- Avoid unnecessary allocations inside update loops.
- Avoid scanning unrelated entities.
- Use spatial partitioning only when entity counts justify it.
- Use object pooling when repeated creation and destruction becomes expensive.

### Mobile Constraints

Be mindful of:

- Limited memory.
- Battery consumption.
- Browser tab suspension.
- Device thermal limitations.
- Different GPU capabilities.
- Variable frame rates.

Prioritize stable performance over unnecessary visual complexity.

Always measure before introducing complicated optimizations.

---

## 14. Audio

Use Phaser's sound system.

Support:

- Sound effects.
- Background music.
- Volume settings.
- Muting.
- Audio lifecycle management.

### Mobile Browser Considerations

Browser autoplay policies may prevent audio from playing before user interaction.

Initialize or unlock audio through an appropriate user gesture.

Do not assume background music can automatically start when the page loads.

Avoid creating duplicate audio instances unnecessarily.

---

## 15. Browser Compatibility

The game targets mobile browsers first, with desktop browser support.

Test at least:

- Mobile Chrome.
- Mobile Safari.
- Desktop Chrome.

Where practical, also test Firefox and other supported browsers.

Check:

- Rendering consistency.
- Touch interactions.
- Responsive scaling.
- Audio restrictions.
- Asset loading.
- Browser lifecycle behavior.
- Memory usage during extended gameplay.

Avoid depending on experimental browser APIs without a clear reason.

---

## 16. Error Handling and Debugging

Use Phaser's built-in debugging and browser developer tools.

During development:

- Surface asset loading failures.
- Avoid silently swallowing exceptions.
- Log meaningful debugging information.
- Remove noisy debug logging from production.
- Use Phaser debug tools when helpful.
- Verify scene lifecycle behavior.

Avoid excessive console logging inside update loops.

Do not hide errors using broad empty catch blocks.

---

## 17. Anti-Patterns to Avoid

Avoid the following:

### Updating Everything Every Frame

Do not perform unnecessary work in `update()`.

### Mixing Gameplay and Rendering

Do not make sprite position or animation state the only source of gameplay truth.

### Hardcoded Screen Coordinates

Do not assume a fixed screen resolution.

### Unmanaged Timers

Do not leave intervals and delayed callbacks running after scenes are destroyed.

### Duplicate Input Listeners

Do not register the same listener repeatedly during scene initialization.

### Excessive Game Objects

Do not create unnecessary sprites, graphics, or containers.

### Unnecessary Physics

Do not use a full physics simulation for simple tower range calculations.

### Direct DOM Manipulation

Prefer Phaser for game rendering and interaction. Use DOM elements only when a genuine browser-native UI requirement justifies them.

### Phaser API Guessing

Never invent APIs or rely on examples from incompatible Phaser versions.

---

## 18. Instructions for the Coding Agent

Before implementation:

1. Inspect `package.json` and determine the installed Phaser version.
2. Inspect the relevant scene and game object implementations.
3. Review the existing TypeScript configuration.
4. Check existing patterns before introducing new ones.
5. Consult official documentation when API behavior is uncertain.

During implementation:

1. Use correct Phaser APIs for the installed version.
2. Keep TypeScript strict.
3. Follow the `game-architecture` skill.
4. Keep gameplay logic separate from rendering.
5. Handle object and scene lifecycles correctly.
6. Consider mobile input and performance.
7. Avoid unnecessary dependencies.

After implementation:

1. Run TypeScript checks.
2. Run relevant unit tests.
3. Run linting if configured.
4. Test the feature in an actual browser.
5. Check mobile viewport behavior for UI and input changes.
6. Inspect browser console errors.
7. Verify that timers and event listeners are cleaned up.

When uncertain, inspect the installed Phaser TypeScript definitions rather than guessing.

---

## 19. Definition of Done

A Phaser implementation is complete when:

- It uses APIs compatible with the installed Phaser version.
- TypeScript checks pass.
- Scene lifecycle behavior is correct.
- Game objects are managed safely.
- Input works on the intended devices.
- Timers and listeners are cleaned up.
- Rendering matches the pixel-art requirements.
- No unnecessary per-frame work has been introduced.
- Relevant tests pass.
- Browser behavior has been verified.

**Final principle:**

Use Phaser as the rendering, scene, input, and game lifecycle framework. Keep the actual gameplay rules in well-structured TypeScript systems.

Do not fight the Phaser lifecycle, and do not build unnecessary abstractions around capabilities Phaser already provides.
