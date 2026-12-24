# Art Bible: JSC Tower Defense

The working design reference for all game art (V9). The spec-level source is
[Visual design](specs/visual-design.md); this file must not contradict it.

## Direction

Retro 16-bit pixel art: deliberate pixel clusters, hard edges, strong silhouettes.
No smooth gradients, no blur, no anti-aliased vector look, no photographic textures (V1).

## Palette

The only colors the game uses. Defined here and mirrored in `src/game/utils/constants.ts` (A4).

| Token           | Hex       | Role                                               |
| --------------- | --------- | -------------------------------------------------- |
| `page-bg`       | `#14161c` | page background, letterbox, overlays' backdrop     |
| `ink`           | `#262b33` | outlines, borders, text on accent                  |
| `ground`        | `#4f7a58` | battlefield background                             |
| `ground-shadow` | `#3f6649` | terrain cluster tone — the single shadow tone (V6) |
| `path`          | `#c9a86a` | enemy path                                         |
| `tower`         | `#6d8fb3` | tower sprites                                      |
| `enemy`         | `#c9553e` | enemy sprites                                      |
| `ui-bg`         | `#2b2f3a` | HUD panels, rotate prompt overlay                  |
| `ui-text`       | `#e8e6df` | labels and values                                  |
| `accent`        | `#e5b94f` | primary buttons (Play)                             |

Rules:

- Text sits on its surface at ≥ 4.5:1: `ui-text` on `ui-bg`, `ink` on `accent` (V3).
- State is never communicated by color alone; silhouettes carry identity (V3, G9).

## Pixel grid

- A 16px logical grid on the 960×540 design resolution (V4, A8).
- Positions are integer pixels; sizes snap to the grid where it reads as intentional
  (the HUD bar is 3 cells tall, the path band is 3 cells wide).
- Rendering: nearest-neighbor scaling, `roundPixels` on, no texture smoothing (V4).

## Outlines and shading (V6)

- Major shapes carry a 2px `ink` outline at design resolution.
- Light comes from the top-left.
- At most one shadow tone and one highlight tone per sprite.
- No gradients, no blurred shadows, no single-edge borders (V7).

## Sprite sizes (V4)

| Kind          | Size           |
| ------------- | -------------- |
| Icons         | 16×16          |
| Basic enemies | 32×32          |
| Towers        | 32×32 or 48×48 |

The sprites follow these sizes: the enemy a 32×32 body, the tower a 48×48 footprint — different silhouettes on purpose (G9, G37, G78).

## Style principles

- Strong silhouette first: a shape must be recognizable without its color.
- Flat fills plus outline; shading is a step, never a gradient.
- Every asset stays inside the palette above. A new color is a spec change, not an art decision.
- No decorative animation (V8): state changes that are not gameplay feedback are immediate.
