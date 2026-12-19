# Design system: JSC Tower Defense

## Fonts

A pixel font for the title and HUD labels, served from the app's own packages (e.g. `@fontsource/press-start-2p`) so the game works offline; a system sans-serif for small or secondary text. Confirm with computed styles, because a fallback font can look close.

## Colors

The palette and roles live in `docs/specs/visual-design.md` (V2): `page-bg`, `ink`, `ground`, `ground-shadow`, `path`, `tower`, `enemy`, `ui-bg`, `ui-text`, `accent`.

Side by side: the three HUD values (health, currency, wave) are all `ui-text` on the `ui-bg` bar (V2). Contrast rule: at least 4.5:1 for text. Text on `accent` (gold) always uses `ink`, never `ui-text`.

## Surfaces

Dark `ui-bg` panels with 2px `ink` borders. Primary buttons: `accent` fill, `ink` border, `ink` label; pressed: darker fill, 2px down-shift. The HUD pause button: `ui-bg` fill, `ink` border, `ui-text` glyph; pressed: `accent` fill, `ink` glyph. No gradients, no blurred shadows, no borders on one edge only.

## Avoid

Smooth gradients, blur, glassmorphism, the anti-aliased vector look, hover-only states, communicating state by color alone (shape must carry it too), and anything that breaks pixel crispness (texture smoothing, fractional scaling).

## Tone

Short labels, no jargon, no exclamation marks. Currency is always an integer. Plain language without model tics.
