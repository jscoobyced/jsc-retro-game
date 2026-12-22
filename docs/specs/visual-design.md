# Spec: Visual design

Part of the [spec](../spec.md), which has the summary, the terms, the quality rules and the index of every area file.

## Rules

- **V1.** Direction: retro 16-bit pixel art. Deliberate pixel clusters, hard edges, strong silhouettes. No smooth gradients, no blur, no anti-aliased vector look, no photographic textures.
- **V2.** Palette: a small named palette, central to all assets. It is defined in `docs/ART_BIBLE.md` (V9) and mirrored in `utils/constants.ts` (A4):

| Token           | Hex       | Role                                               |
| --------------- | --------- | -------------------------------------------------- |
| `page-bg`       | `#14161c` | page background, letterbox, overlays' backdrop     |
| `ink`           | `#262b33` | outlines, borders, text on accent                  |
| `ground`        | `#4f7a58` | battlefield background                             |
| `ground-shadow` | `#3f6649` | terrain cluster tone — the single shadow tone (V6) |
| `path`          | `#c9a86a` | enemy path                                         |
| `tower`         | `#6d8fb3` | placeholder tower                                  |
| `enemy`         | `#c9553e` | placeholder enemy                                  |
| `ui-bg`         | `#2b2f3a` | HUD panels, rotate prompt overlay                  |
| `ui-text`       | `#e8e6df` | labels and values                                  |
| `accent`        | `#e5b94f` | primary buttons (Play)                             |

- **V3.** Contrast: text on its surface is at least 4.5:1 (`ui-text` on `ui-bg`; `ink` on `accent`). Gameplay shapes stay distinguishable without color: the tower and the enemy use different silhouettes (G9), and no state is communicated by color alone.
- **V4.** Pixel grid: a 16px logical grid; design resolution 960×540 (A8). Nearest-neighbor scaling, integer pixel positions, `roundPixels` on, no texture smoothing. Sprite sizes: icons 16×16, basic enemies 32×32, towers 32×32 or 48×48.
- **V5.** Typography: a pixel font for the title and HUD labels, served from the app's own packages (e.g. `@fontsource/press-start-2p`) so it works offline (Q3); a system sans-serif for small or secondary text. Essential information is never made hard to read for style's sake.
- **V6.** Outlines and shading: 2px `ink` outlines at design resolution on major shapes; light from top-left; at most one shadow tone and one highlight tone per sprite.
- **V7.** Surfaces and components: no gradients, no blurred shadows, no single-edge borders.

| Component                | Style                                                                                                                                                                                                                                                                  |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Primary button (Play)    | `accent` fill, 2px `ink` border, `ink` label; pressed: darker fill, 2px down-shift                                                                                                                                                                                     |
| Start Wave button (HUD)  | primary style, label "Start Wave"; disabled (wave active): `ui-bg` fill, `ui-text` label (G34)                                                                                                                                                                         |
| Pause button (HUD)       | `ui-bg` fill, 2px `ink` border, `ui-text` glyph; pressed: `accent` fill, `ink` glyph                                                                                                                                                                                   |
| HUD bar                  | `ui-bg` fill, 2px `ink` bottom border, `ui-text` labels and values                                                                                                                                                                                                     |
| Enemy health bar         | 2px `ink` border, `ui-bg` track, `accent` fill (G26)                                                                                                                                                                                                                   |
| Rotate prompt            | full-screen `ui-bg` overlay, centered `ui-text` message (G21)                                                                                                                                                                                                          |
| Tower selection panel    | `ui-bg` fill, 2px `ink` border, `ui-text` labels and cost; the tower icon in the `tower` token (G38); 230px wide, 16px from the left and bottom edges, grown to fit its text (the description wraps at 150px) (G38)                                                    |
| Tower card, selected     | 2px `accent` border in place of `ink` — the only `accent`-bordered element while placing (G38, G39)                                                                                                                                                                    |
| Tower card, unaffordable | the card's contents (icon, name, cost, description) at 50% opacity, with a padlock glyph at the card's center: a 24×16 `ui-text` body, 2px `ink` outline, 6×6 `ink` keyhole, and a shackle above the body in 2px `ui-text` with a 2px `ink` outline on each side (G48) |
| Placement ghost, valid   | the tower's fill at 50% opacity, 2px `accent` outline, a `ui-text` check symbol at its center (G39)                                                                                                                                                                    |
| Placement ghost, invalid | the tower's fill at 50% opacity, 2px dashed `enemy` outline, an `enemy` cross symbol at its center (G39)                                                                                                                                                               |
| Cancel button            | `ui-bg` fill, 2px `ink` border, `ui-text` label "Cancel"; pressed: 2px down-shift (G39)                                                                                                                                                                                |
| Selected tower highlight | a 2px `accent` square outline around the tower, 4px clear (G42)                                                                                                                                                                                                        |
| Range circle             | 2px `accent` stroke, no fill, drawn in world coordinates (G42)                                                                                                                                                                                                         |
| Projectile               | an 8×8 `ui-text` square, no outline, with a two-step trail of 4×4 `ink` squares at 50% opacity behind it along its path of travel (G51)                                                                                                                                |
| Muzzle flash             | a 6×6 `accent` square at the firing tower's muzzle, shown for one frame (G53)                                                                                                                                                                                          |
| Hit flash                | the hit enemy's sprite filled `ui-text` in place of the `enemy` fill — the 2px `ink` outline unchanged — for one frame, with a 4×4 `accent` spark at the hit point (G53)                                                                                               |
| Defeat effect            | a small burst of five 4×4 squares in `enemy` and `ui-text` tones scattered at the defeated enemy's position, gone within a few frames (G53)                                                                                                                            |
| Tower information panel  | the tower selection panel's (G38) surface switched to the selected tower's info (G42): same `ui-bg` fill, 2px `ink` border, `ui-text` labels and values; the tower card is hidden                                                                                      |

- **V8.** Motion: no decorative animation. Gameplay motion is allowed and expected — enemies travel the path, the health bar tracks health — and combat feedback is allowed: the hit flash, the muzzle flash, and the defeat effect (G53), each a short, gameplay-triggered change. Nothing else flashes; state changes that are not combat feedback remain immediate color or position changes.
- **V9.** Design reference: `docs/ART_BIBLE.md` is written during the build and holds the full palette table, pixel grid guidelines, outline and shading conventions, sprite size conventions, and style principles. This file is the spec-level source; the art bible must not contradict it.
