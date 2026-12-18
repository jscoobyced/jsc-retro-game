---
name: game-ui-ux
description: Design and implement clear, responsive, mobile-first interfaces for a retro pixel-art tower defense game built with Phaser 4 and TypeScript. Use when creating or improving HUDs, menus, tower selection, upgrade panels, touch controls, game feedback, and responsive layouts.
---

# Game UI/UX

## Purpose

Create a polished, intuitive interface for a retro pixel-art tower defense game that runs primarily in mobile browsers.

The interface must:

- Work comfortably on touchscreens.
- Remain readable at small screen sizes.
- Keep important gameplay information visible.
- Make common actions easy to discover and perform.
- Match the game's retro pixel-art visual identity.
- Avoid obstructing the battlefield.
- Support desktop browsers without compromising mobile usability.

Prefer simple, clear interfaces over elaborate UI systems.

## 1. Core UX Principles

### Mobile-first

Design for a small phone screen first, then adapt for larger screens.

Do not design a desktop interface and simply shrink it for mobile.

Prioritize:

1. Clear gameplay visibility.
2. Large, accessible touch targets.
3. Minimal interaction steps.
4. Readable text and icons.
5. Consistent placement of controls.

### Clarity over decoration

Every interface element should communicate useful information or provide an actionable control.

Avoid:

- Excessive borders and panels.
- Unnecessary decorative elements.
- Tiny labels.
- Overcrowded HUDs.
- Excessive animations.
- Ambiguous icons without recognizable meaning.

### Consistency

Use consistent:

- Colors and typography.
- Button shapes and sizes.
- Panel spacing.
- Icon styles.
- Interaction feedback.
- Selected, disabled, and active states.

Define reusable UI styles rather than styling each component independently.

## 2. Mobile Screen Layout

Use a responsive layout that adapts to portrait and landscape orientations.

### Portrait layout

Treat portrait orientation as the primary mobile layout unless the game design explicitly requires landscape.

Suggested structure:

- Top area: health, currency, wave information, pause.
- Middle area: battlefield.
- Bottom area: tower selection and contextual controls.

Keep the battlefield as large as reasonably possible.

Avoid covering important paths, enemies, towers, or placement areas with permanent UI panels.

### Landscape layout

For landscape screens:

- Use the additional horizontal space for controls and information.
- Keep the battlefield central.
- Consider placing tower selection along one edge.
- Avoid stretching the game world unnaturally.

### Safe areas

Account for mobile browser safe areas and device insets.

Important controls must not be placed too close to:

- Screen edges.
- Rounded corners.
- Notches.
- Home indicators.
- Browser interface overlays.

Use CSS safe-area insets where appropriate, and verify behavior on real mobile browsers.

## 3. Touch Interaction

Touch is the primary input method.

### Touch targets

- Aim for touch targets around 44–48 CSS pixels or larger.
- Keep frequently used controls comfortably separated.
- Avoid placing destructive or expensive actions directly beside common actions.
- Ensure icons have enough surrounding clickable area.

The visible artwork can be smaller than its interactive hit area.

### Pointer input

Use Phaser's pointer input system consistently for mouse and touch.

Support:

- Tap to select.
- Tap to confirm placement.
- Tap to select an existing tower.
- Tap outside a panel to dismiss it where appropriate.
- Clear visual feedback during selection and placement.

Avoid requiring hover for essential information or actions. Mobile devices do not have reliable hover behavior.

### Placement interaction

Tower placement should be predictable:

1. Player selects a tower type.
2. The game displays a placement preview.
3. The preview communicates whether the location is valid.
4. Player taps to confirm placement.
5. The game provides clear success or failure feedback.

Show invalid placement locations clearly.

Do not rely only on color to communicate validity; combine color with shape, outline, or an icon.

Prevent accidental placement when the player is trying to interact with a nearby UI element.

### Input conflicts

Separate battlefield interactions from UI interactions.

A tap on a button or panel must not also trigger a battlefield action underneath it.

Use clear input boundaries and appropriate event handling.

## 4. HUD Design

The HUD should display essential information without dominating the screen.

Typical elements:

- Player health or remaining lives.
- Current currency.
- Current wave.
- Enemy progress or wave status where useful.
- Pause button.
- Game speed control if supported.

### Information hierarchy

Prioritize information based on gameplay importance.

Use:

- Strong visual emphasis for critical health.
- Consistent currency iconography.
- Clear wave numbering.
- Distinct active and inactive states.
- Short labels and recognizable icons.

Do not display every internal game statistic.

### Updates

When values change:

- Update the relevant UI element immediately.
- Use subtle feedback for currency gains or spending.
- Make health loss noticeable.
- Avoid excessive flashing or distracting animations.

The HUD should reflect the actual game state, not maintain its own independent copy of gameplay values.

## 5. Tower Selection and Upgrade UI

### Tower selection

Tower selection should make available choices easy to compare.

Each tower option should communicate:

- Tower identity.
- Cost.
- Main function or attack type.
- Whether the player can afford it.

Use consistent icon sizes and layouts.

Clearly distinguish:

- Available towers.
- Unaffordable towers.
- Currently selected towers.
- Locked towers, if progression supports them.

Do not rely on opacity alone to communicate unavailable options.

### Tower information panel

When a placed tower is selected, display useful information such as:

- Tower name.
- Current level.
- Damage.
- Attack speed.
- Range.
- Special effect, if applicable.
- Upgrade cost.
- Sell value, if selling is supported.

Avoid showing unnecessary decimal precision.

### Upgrade actions

Upgrade buttons should clearly communicate:

- What the upgrade changes.
- Its cost.
- Whether it is affordable.
- The resulting level.

After an upgrade:

- Update the displayed statistics.
- Update currency.
- Show clear confirmation feedback.
- Reflect any visual change to the tower.

### Selling towers

If selling is supported:

- Separate selling from upgrading.
- Display the refund amount before confirmation.
- Prevent accidental sales through poor button placement.
- Provide clear feedback after selling.

## 6. Menus and Game States

Create consistent interfaces for:

- Main menu.
- Pause menu.
- Settings.
- Wave preparation, if applicable.
- Game over.
- Victory.

### Main menu

Keep the main action obvious.

Typical elements:

- Game title.
- Play button.
- Settings button.
- Optional help or tutorial button.

Avoid excessive menu navigation.

### Pause menu

Provide:

- Resume.
- Restart, if supported.
- Settings.
- Return to main menu, if supported.

The game must actually stop or pause gameplay when the pause menu is active.

### Game over and victory

Make the result immediately understandable.

Display:

- Victory or defeat.
- Final wave or level reached.
- Relevant score or statistics.
- Retry action.
- Return to menu action.

Use clear visual distinction between success and failure.

## 7. Visual Style

The interface must match the game's retro pixel-art aesthetic.

### Pixel-art consistency

Use:

- A limited color palette.
- Crisp edges.
- Consistent outlines.
- Pixel-inspired icons.
- Deliberate spacing and alignment.
- Consistent visual scale.

Avoid mixing pixel-art elements with unrelated modern glossy gradients, blurred shadows, or overly smooth illustrations.

### Typography

Choose readable pixel-style typography where practical.

If a pixel font reduces readability at small sizes:

- Use a simpler font for secondary information.
- Preserve the retro identity through colors, borders, and iconography.
- Maintain adequate text contrast.

Never make essential gameplay information difficult to read for aesthetic reasons.

### UI components

Create reusable components or helpers for:

- Buttons.
- Panels.
- Labels.
- Icons.
- Resource indicators.
- Tooltips or information popups.
- Selection highlights.
- Progress bars.

Use consistent styling and interaction behavior.

## 8. Feedback and Animation

Every important action should have a clear response.

Examples:

- Button press feedback.
- Tower selection highlight.
- Placement preview.
- Currency gain indicator.
- Upgrade confirmation.
- Health damage feedback.
- Wave start notification.
- Victory or defeat transition.

### Animation principles

- Keep UI animations short.
- Use animation to communicate state changes.
- Avoid blocking gameplay with long transitions.
- Avoid excessive screen shake.
- Respect reduced-motion preferences where practical.

Animations must not make controls difficult to tap or delay important gameplay actions.

## 9. Accessibility and Readability

Ensure:

- Text has sufficient contrast.
- Essential information is not communicated by color alone.
- Buttons have clear labels or recognizable icons.
- Touch targets are large enough.
- UI text scales appropriately.
- Important controls remain usable at different screen sizes.

Avoid:

- Tiny text.
- Low-contrast labels.
- Overlapping controls.
- Rapid flashing.
- Essential hover-only interactions.

Test the interface on actual narrow viewports, not just desktop browser previews.

## 10. Responsive Implementation

Keep layout logic separate from gameplay logic.

Use a clear approach to:

- Determine viewport dimensions.
- Calculate UI positions.
- Resize or reposition UI elements.
- Handle orientation changes.
- Preserve battlefield visibility.
- Account for safe areas.

Do not scatter hardcoded screen coordinates throughout unrelated game classes.

Prefer reusable layout functions and named layout constants.

When the viewport changes:

- Recalculate UI positions.
- Update relevant camera or scaling settings.
- Preserve game state.
- Avoid recreating gameplay entities unnecessarily.

Use CSS for page-level layout and Phaser for in-game UI where appropriate. Do not create two competing systems for the same interface elements without a clear reason.

## 11. Performance

The game must remain responsive on ordinary mobile devices.

- Avoid creating new UI objects every frame.
- Reuse text and graphics objects.
- Update only values that have changed.
- Avoid excessive particle effects.
- Avoid unnecessary layout recalculations.
- Clean up listeners when scenes or UI components are destroyed.

Do not use expensive visual effects for minor interface feedback.

## 12. Testing Requirements

Test UI behavior at minimum across:

- Narrow portrait viewport.
- Larger portrait viewport.
- Landscape mobile viewport.
- Desktop viewport.
- Touch input.
- Mouse input.

Verify:

- No overlapping UI elements.
- No clipped text.
- No inaccessible buttons.
- No accidental battlefield interactions through UI.
- Correct currency and health updates.
- Correct selection and upgrade behavior.
- Correct pause and resume behavior.
- Correct resizing and orientation changes.

Use Playwright for browser-level layout and interaction checks when available.

## 13. Common Mistakes to Avoid

Do not:

- Design exclusively for desktop.
- Shrink desktop controls to fit mobile.
- Use tiny touch targets.
- Depend on hover interactions.
- Cover the battlefield with permanent panels.
- Show too much information at once.
- Use inconsistent button styles.
- Allow UI taps to trigger battlefield actions.
- Duplicate gameplay state inside UI components.
- Scatter hardcoded layout coordinates throughout the codebase.
- Add animation that interferes with gameplay.

## 14. Agent Workflow

When implementing or changing UI:

1. Inspect the existing project structure and UI conventions.
2. Read the project's `AGENTS.md` and relevant skills.
3. Identify the relevant gameplay state and events.
4. Check the current viewport and scaling approach.
5. Design the interaction flow before implementing it.
6. Implement reusable UI components where appropriate.
7. Test touch and mouse interaction.
8. Test portrait, landscape, and desktop layouts.
9. Verify that UI actions correctly update gameplay state.
10. Run relevant tests and fix regressions.

Keep changes focused. Do not redesign unrelated screens when implementing a small UI feature.

## Definition of Done

A UI feature is complete when:

- It matches the game's visual identity.
- It works on mobile and desktop.
- Touch targets are comfortable to use.
- Text and important information are readable.
- It does not obstruct essential gameplay.
- It correctly reflects the game's actual state.
- It handles resizing and orientation changes.
- It has appropriate interaction feedback.
- It does not introduce avoidable performance problems.
- Its relevant interactions have been tested.
