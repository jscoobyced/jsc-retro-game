## PixelLab MCP — Graphic Asset Creation and Polish

Use the **PixelLab MCP** as the primary tool for creating, refining, and polishing the game's pixel-art graphic assets.

Before starting:

1. Inspect the available MCP tools and their capabilities.
2. Identify the PixelLab tools for generating, editing, animating, and exporting pixel-art assets.
3. Check the available output formats, dimensions, transparency support, and animation capabilities.
4. Use the available PixelLab MCP tools directly rather than manually recreating artwork that PixelLab can produce or improve.

### Asset creation and refinement

Use PixelLab MCP to create or polish:

- Tower sprites and their upgrade variations.
- Enemy sprites and animation frames.
- Projectile sprites.
- Explosions and combat effects.
- Terrain and environmental details.
- UI icons and decorative elements.
- Other pixel-art assets used in the game.

### Art direction

All generated assets must follow `docs/ART_BIBLE.md`.

Maintain:

- Consistent pixel scale.
- Consistent color palette.
- Consistent outline and shading style.
- Consistent lighting direction.
- Clear silhouettes.
- Transparent backgrounds where appropriate.
- Readability at actual in-game display sizes.

Do not generate unrelated assets with inconsistent styles.

### Animation

Where supported by PixelLab MCP, use it to create:

- Enemy walking animations.
- Tower attack animations.
- Projectile animations.
- Explosion animations.
- Enemy hit and death animations.
- Environmental animations.

Ensure animation frames have consistent dimensions, alignment, and visual proportions.

### Integration into Phaser

After generating assets:

1. Export them in a format supported by the existing Phaser asset pipeline.
2. Organize files into the existing asset directory structure.
3. Register assets in the centralized asset catalog.
4. Create or update Phaser animation definitions.
5. Verify rendering at actual gameplay size.
6. Check transparency, scaling, frame alignment, and animation playback.
7. Optimize assets for mobile browser performance.

Prefer sprite sheets or other efficient formats when appropriate and supported.

### SVG compatibility

The existing SVG workflow remains available for:

- Procedural artwork.
- Simple UI graphics.
- Scalable interface elements.
- Assets that are more suitable for code-authored SVG.

Use PixelLab for pixel-art assets where it provides a better result. Do not force every asset into SVG if PixelLab produces a more suitable sprite format.

### Important constraints

- Use PixelLab MCP rather than external AI image-generation services.
- Do not use GPU-based image-generation tools.
- Do not download unrelated third-party sprite packs.
- Do not silently substitute placeholder artwork when asset generation fails.
- If PixelLab cannot produce a particular asset or format, explain the limitation and use the existing code-authored SVG workflow as a fallback.
- Do not claim an asset was generated or polished unless the MCP operation actually succeeded.

The goal is a visually cohesive, professionally polished pixel-art game, not merely a collection of individually attractive sprites.

## Decisions

- **Chosen design:** mockup 2 "Character" — the middle direction: the MVP silhouettes keep their shapes while gaining character (a round bug with eyes, a streamlined dart, a chunky armored beetle, a cluster of tiny bugs; the tower a turret on a base), light terrain texture (grass tufts, pebbles), a two-frame enemy walk, a fire/recoil on the tower, and a short multi-pixel defeat explosion. Recorded in the "Chosen design" section of `docs/spec.md` (Stage 2, owner's pick).
- **Defaults applied from the design review, pending the owner's objection:** environmental animation is out of this change (V8 keeps "no decorative animation"; the intent's "environmental animations" stay unrequested), and the per-level tower variants (G84) are the same silhouette with added detail — never a new shape or color.
