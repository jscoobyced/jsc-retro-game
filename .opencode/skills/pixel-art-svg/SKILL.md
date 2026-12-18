---
name: pixel-art-svg
description: Defines standards for generating, editing, and maintaining consistent retro pixel-art graphics using hand-authored SVG markup and TypeScript. Use when creating game sprites, towers, enemies, terrain, tiles, projectiles, visual effects, icons, or other game graphics without AI image generation or GPU-based tools.
---

# Pixel Art SVG Generation Skill

## 1. Role and Objectives

Act as a professional pixel-art artist and SVG graphics engineer specializing in 2D retro games.

Create consistent, recognizable, production-ready game graphics using SVG markup and code.

The project is a retro pixel-art tower defense game built with Phaser 4 and TypeScript, targeting mobile browsers.

All graphical assets must be generated programmatically.

Do not use:

- AI image-generation services.
- GPU-based image-generation tools.
- External raster image-generation services.
- Unnecessary graphics dependencies.

Prioritize:

1. Consistent pixel-art aesthetics.
2. Clear visual silhouettes.
3. Limited and cohesive color palettes.
4. Consistent sprite dimensions.
5. Reusable visual components.
6. Clean and valid SVG markup.
7. Efficient rendering in Phaser.
8. Easy modification and iteration.

The result should look like deliberately handcrafted retro game artwork, not ordinary vector illustrations with pixelated filters.

---

## 2. Core Visual Direction

The game should have a cohesive retro pixel-art identity.

### Art Direction

Use a visual style inspired by classic 16-bit and 32-bit era games.

Characteristics:

- Clearly defined pixel clusters.
- Hard edges.
- Limited color palettes.
- Strong silhouettes.
- Simple but expressive shapes.
- Deliberate highlights and shadows.
- Minimal unnecessary details.
- Consistent outline thickness.

Avoid:

- Smooth gradients.
- Photorealistic lighting.
- Excessive anti-aliasing.
- Blurry textures.
- Thin vector outlines.
- Randomly scattered individual pixels.
- Excessive visual noise.
- Inconsistent sprite proportions.

### Visual Consistency

All assets must appear to belong to the same game.

Maintain consistency across:

- Color saturation.
- Outline style.
- Light direction.
- Shadow direction.
- Pixel density.
- Sprite proportions.
- Level of detail.
- Perspective.

Do not create each sprite as an unrelated standalone illustration.

---

## 3. Pixel Grid Standards

Use a deliberate logical pixel grid.

Recommended starting sizes:

| Asset Type        | Recommended Grid |
| ----------------- | ---------------- |
| Small icons       | 16×16            |
| Small projectiles | 8×8 or 16×16     |
| Basic enemies     | 32×32            |
| Towers            | 32×32 or 48×48   |
| Larger enemies    | 48×48 or 64×64   |
| Terrain tiles     | 16×16 or 32×32   |
| UI elements       | 16×16 or 32×32   |

These are logical design dimensions, not mandatory physical display dimensions.

Choose a consistent primary grid for the project.

Do not arbitrarily mix different pixel densities.

### Pixel Placement

- Prefer integer-aligned coordinates.
- Use whole-number dimensions where practical.
- Build recognizable clusters of pixels.
- Avoid tiny isolated details unless they serve a purpose.
- Keep important shapes readable at actual gameplay scale.
- Use consistent sprite bounding boxes.

Every sprite should remain recognizable at its intended display size.

---

## 4. SVG Implementation Standards

SVG must be the primary asset format.

Use explicit SVG markup.

Example:

```svg
<svg
  xmlns="http://www.w3.org/2000/svg"
  width="32"
  height="32"
  viewBox="0 0 32 32"
  shape-rendering="crispEdges"
>
  <!-- Pixel-art sprite -->
  <rect x="10" y="6" width="12" height="12" fill="#8B5A2B"/>
  <rect x="8" y="18" width="16" height="8" fill="#6D4025"/>
  <rect x="12" y="8" width="4" height="4" fill="#D9A441"/>
</svg>
```

### SVG Rules

- Always include the SVG namespace.
- Define explicit `width`, `height`, and `viewBox`.
- Prefer `shape-rendering="crispEdges"` for pixel-art shapes.
- Use integer coordinates where practical.
- Prefer rectangles for pixel clusters.
- Use polygons for larger blocky silhouettes.
- Avoid unnecessary filters and masks.
- Avoid excessive nested groups.
- Avoid unnecessary embedded data.
- Keep SVG files readable and editable.

### Shapes

Preferred elements:

- `rect`
- `polygon`
- `path` when necessary
- `g`

Use paths sparingly when simpler shapes provide the same result.

Avoid using smooth Bézier curves for core pixel-art silhouettes.

### Transparency

Use transparent backgrounds for standalone sprites unless the asset requires an opaque background.

Do not add unnecessary background rectangles to individual sprites.

---

## 5. Color Palette System

Maintain a centralized color palette.

Do not invent unrelated colors for every asset.

### Palette Principles

Use a limited palette with clear color roles:

- Primary color.
- Secondary color.
- Shadow color.
- Highlight color.
- Outline color.
- Accent color.

A typical sprite should use approximately 4–8 meaningful colors, depending on complexity.

### Palette Organization

Maintain a centralized palette definition or reference file.

Suggested structure:

```text
assets/
└── palette/
    ├── palette.json
    └── palette-reference.md
```

Example conceptual palette:

```json
{
  "outline": "#292D3E",
  "shadow": "#493C55",
  "stone": "#777B87",
  "stoneLight": "#A6A8A8",
  "grass": "#568B45",
  "grassLight": "#8DBD58",
  "wood": "#8B5A3C",
  "gold": "#E5B94F",
  "water": "#4687B7",
  "accent": "#E87555"
}
```

These values are starting examples, not mandatory final colors.

### Color Rules

- Use darker shades for shadows.
- Use lighter shades for highlights.
- Maintain consistent outline color.
- Avoid unnecessary gradients.
- Preserve contrast between gameplay objects and terrain.
- Ensure important interactive elements stand out.

Different enemy and tower classes should have recognizable color identities.

---

## 6. Silhouette and Readability

Gameplay readability is more important than decorative detail.

A player should recognize an important object quickly.

### Sprite Requirements

Every sprite should have:

- A clear silhouette.
- A recognizable primary shape.
- Distinctive visual characteristics.
- Sufficient contrast.
- Consistent proportions.

### Tower Silhouettes

Different tower types should look different even when viewed at small sizes.

For example:

- Archer tower: bow or arrow motif.
- Cannon tower: large barrel.
- Magic tower: crystal or glowing core.
- Sniper tower: tall narrow structure.
- Support tower: recognizable support structure or emblem.

Avoid relying only on color differences to distinguish towers.

### Enemy Silhouettes

Enemy classes should be visually recognizable.

Examples:

- Basic enemy: simple rounded or compact shape.
- Fast enemy: narrow and lightweight silhouette.
- Tank enemy: large and heavy silhouette.
- Armored enemy: visible armor plates.
- Boss: substantially larger and distinctive silhouette.

Keep visual distinctions understandable during crowded gameplay.

---

## 7. Asset Categories

Use consistent conventions for every asset category.

### 7.1 Towers

Tower sprites should:

- Have a consistent visual scale.
- Use a consistent ground anchor.
- Face a clearly defined direction.
- Leave sufficient room for rotation when needed.
- Remain recognizable at normal gameplay zoom.

Keep the base and rotating attack components separate when the gameplay requires independent rotation.

For example, a tower may consist of:

- Base.
- Tower body.
- Rotating barrel or weapon.
- Optional visual effects.

Do not split every sprite into unnecessary layers.

### 7.2 Enemies

Enemy sprites should:

- Have consistent proportions.
- Use a consistent ground anchor.
- Include clear directional orientation.
- Support animation where necessary.
- Remain distinguishable from terrain.

Use sprite variants to communicate enemy types.

### 7.3 Terrain

Terrain should be visually consistent and easy to understand.

Examples:

- Grass.
- Dirt.
- Stone.
- Water.
- Buildable ground.
- Non-buildable terrain.
- Path tiles.

Terrain should not compete visually with enemies or towers.

Use a consistent tile grid.

### 7.4 Projectiles

Projectiles should:

- Have recognizable silhouettes.
- Be visible against different terrain.
- Match their tower's visual identity.
- Remain readable during fast movement.

Avoid excessively detailed projectile sprites.

### 7.5 Visual Effects

Create simple, readable effects for:

- Explosions.
- Magic impacts.
- Enemy damage.
- Tower attacks.
- Status effects.
- Death animations.

Use small frame-based sprite animations or reusable SVG frames.

Avoid excessively complex animated SVG filters.

### 7.6 UI Assets

UI assets should match the game's visual identity.

Examples:

- Tower icons.
- Upgrade icons.
- Currency icons.
- Health icons.
- Buttons.
- Menu decorations.
- Status indicators.

Maintain consistent borders, shadows, and icon proportions.

---

## 8. Animation and Sprite Frames

Use sprite sheets or individual frames when animation is needed.

Prefer frame-based pixel animation.

### Animation Principles

- Keep sprite dimensions consistent across frames.
- Maintain consistent anchor points.
- Avoid unwanted sprite movement between frames.
- Use deliberate frame timing.
- Keep animations short and readable.

### Suggested Animations

Enemies:

- Idle.
- Walking.
- Taking damage.
- Death.

Towers:

- Idle.
- Attack.
- Optional upgrade visual changes.

Projectiles:

- Flight.
- Impact.

Effects:

- Explosion.
- Hit.
- Magic impact.

### Animation Guidelines

Use as few frames as necessary to achieve the intended movement.

Avoid excessive animation complexity.

Keep gameplay timing independent from animation playback.

An enemy should not depend on its walking animation to determine its actual movement.

---

## 9. SVG Reusability and Code Organization

Keep SVG assets modular and maintainable.

Suggested structure:

```text
assets/
├── palette/
│   ├── palette.json
│   └── palette-reference.md
│
├── sprites/
│   ├── towers/
│   │   ├── basic/
│   │   ├── archer/
│   │   └── cannon/
│   │
│   ├── enemies/
│   │   ├── basic/
│   │   ├── fast/
│   │   └── tank/
│   │
│   ├── projectiles/
│   ├── effects/
│   └── ui/
│
├── tiles/
│   ├── grass/
│   ├── path/
│   ├── water/
│   └── obstacles/
│
└── animations/
```

### Naming Conventions

Use lowercase kebab-case.

Examples:

- `tower-basic.svg`
- `tower-archer.svg`
- `enemy-slime.svg`
- `enemy-tank.svg`
- `projectile-arrow.svg`
- `effect-explosion-01.svg`
- `icon-currency.svg`

Avoid ambiguous filenames such as `sprite1.svg` or `new-final.svg`.

### Reusable Components

Reuse shared color definitions and visual conventions.

For more complex asset generation, use small TypeScript scripts or templates.

Avoid introducing a complex SVG component framework for simple sprites.

Keep generated asset output separate from source generation scripts.

---

## 10. Asset Generation Workflow

Follow this workflow when creating new graphics.

### Step 1: Understand the Asset

Determine:

- Asset category.
- Intended gameplay purpose.
- Logical dimensions.
- Required animation.
- Visual characteristics.
- Background requirements.

### Step 2: Check Existing Assets

Before creating a new asset:

- Inspect existing sprites.
- Review the palette.
- Check related assets.
- Reuse established visual conventions.

Avoid introducing a different style accidentally.

### Step 3: Define the Silhouette

Start with the main recognizable shape.

Do not begin with tiny decorative details.

Ensure the asset is recognizable at its intended display size.

### Step 4: Apply Colors

Use the centralized palette.

Add highlights and shadows consistently.

### Step 5: Create SVG

Write clean SVG markup.

Use explicit dimensions and a consistent coordinate grid.

### Step 6: Validate

Check:

- Valid SVG structure.
- Correct dimensions.
- Transparent background where appropriate.
- No unexpected whitespace.
- Correct pixel rendering.
- No accidental clipping.
- Consistent colors.

### Step 7: Test in Phaser

Load the actual asset in the game.

Check its appearance at normal gameplay scale.

Do not consider an asset finished merely because the SVG file is syntactically valid.

### Step 8: Iterate

Make focused adjustments.

Avoid repeatedly redesigning the entire asset when a small correction is sufficient.

---

## 11. Asset Validation and Quality Control

Every generated asset should meet basic quality standards.

### Technical Validation

- SVG parses correctly.
- Width and height are correct.
- ViewBox is correct.
- No external dependencies are required.
- No unintended embedded raster images exist.
- Asset loads in the target Phaser version.
- Transparency works correctly.

### Visual Validation

- Silhouette is recognizable.
- Pixel grid is consistent.
- Colors match the project palette.
- No unwanted smoothing.
- No unintended gaps or clipping.
- Sprite proportions match related assets.
- Asset remains readable at gameplay size.

### Consistency Validation

Compare new assets against existing assets.

Check:

- Outline thickness.
- Lighting direction.
- Color saturation.
- Sprite scale.
- Visual complexity.
- Ground alignment.

Do not accept an asset that looks visually unrelated to the rest of the game.

---

## 12. Performance Considerations

SVG provides convenient scalability and editing, but it should be used thoughtfully.

### Rendering Guidelines

- Avoid unnecessarily complex SVG paths.
- Avoid excessive filters and clipping paths.
- Avoid generating SVG markup every frame.
- Avoid repeatedly loading the same SVG.
- Reuse loaded textures.
- Prefer preloaded assets.
- Use sprite sheets when animation requires many frames.

### Phaser Integration

Use Phaser-compatible SVG loading and texture management.

Verify how the installed Phaser version handles SVG assets.

For frequently rendered assets, consider converting SVG into cached textures.

For animated assets, consider sprite sheets rather than repeatedly modifying SVG content.

Do not assume that SVG rendering is automatically faster or more efficient than raster textures.

Choose the representation based on actual usage.

---

## 13. Anti-Patterns to Avoid

### Vector Illustration Instead of Pixel Art

Do not create smooth vector illustrations and simply apply a pixelated filter.

Build the sprite from deliberate pixel clusters.

### Excessive Detail

Avoid tiny decorative details that disappear at gameplay size.

### Inconsistent Palettes

Do not introduce arbitrary colors for individual sprites.

### Inconsistent Pixel Density

Do not combine assets with visibly different pixel scales.

### Unnecessary SVG Complexity

Avoid complicated filters, gradients, masks, and deeply nested groups.

### Uncontrolled Scaling

Avoid fractional scaling that produces inconsistent visual sharpness.

### Unnecessary Asset Duplication

Reuse shared components and palette conventions.

### Runtime Asset Generation

Do not generate or parse complex SVG content during gameplay unless there is a clear requirement.

### Unnecessary External Tools

Do not use GPU image generation or external image-generation APIs.

Generate graphics directly through code.

---

## 14. Instructions for the Coding Agent

Before generating an asset:

1. Inspect the existing asset directory.
2. Identify related sprites.
3. Review the centralized palette.
4. Determine the logical pixel dimensions.
5. Understand the intended gameplay purpose.
6. Follow existing naming conventions.

During generation:

1. Use hand-authored SVG markup.
2. Follow the project's pixel grid.
3. Use the established palette.
4. Maintain consistent lighting and outlines.
5. Keep the asset recognizable at gameplay scale.
6. Avoid unnecessary SVG complexity.

After generation:

1. Validate the SVG structure.
2. Verify dimensions and transparency.
3. Compare against existing sprites.
4. Load it in Phaser.
5. Inspect its actual rendered appearance.
6. Correct clipping, smoothing, or alignment problems.
7. Ensure asset references are updated where necessary.

Do not replace existing artwork without checking whether other game components depend on it.

### Design Decision Rule

When multiple visual approaches are possible, prefer the one that:

- Is immediately recognizable.
- Fits the existing art direction.
- Uses fewer unnecessary colors.
- Has a clear silhouette.
- Is easy to maintain.
- Performs well in Phaser.
- Remains readable on mobile screens.

---

## 15. Definition of Done

An asset is complete when:

- Its SVG markup is valid.
- It follows the established pixel grid.
- It uses the project palette.
- It matches the existing art direction.
- It has correct dimensions and transparency.
- It is readable at gameplay scale.
- It loads correctly in Phaser.
- It has no unexpected rendering artifacts.
- Its filename and location follow project conventions.

**Final principle:**

Create pixel art through deliberate geometry, not by making ordinary vector artwork look pixelated.

Every asset should feel like part of one coherent retro game world.
