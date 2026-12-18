# UI check: mvp

## UI check of http://localhost:5173

Checked: main menu and game scene at 1440×900 (plus a pause-button pressed-state capture), the rotate prompt at 390×844 (mobile portrait), and the main menu at 844×390 (mobile landscape). Light mode only — the product has no dark mode.

Screenshots: `.screenshots/main-menu-desktop-1440.png`, `game-scene-desktop-1440.png`, `pause-pressed-desktop-1440.png`, `game-scene-paused-desktop-1440.png`, `rotate-prompt-mobile-390.png`, `main-menu-landscape-844.png`; before-fix evidence `main-menu-desktop-1440-font-bug.png`, `game-scene-desktop-1440-font-bug.png`; 3× zooms of the fixed text `zoom-title.png`, `zoom-hud.png`.

### Broken

None.

### Off-brand

1. **Main menu + game scene (desktop): canvas text rendered in the browser's fallback font (V5).** The title "JSC Tower Defense", the "Play" label and the HUD values "Health 100 / Currency 100 / Wave 1" all drew in a smooth fallback face while the DOM rotate prompt drew correctly in Press Start 2P — visible mismatch. Two causes, confirmed with `document.fonts` and a 3× zoom: (a) the bundled web font was never loaded — canvas text use does not trigger the browser's @font-face fetch and `document.fonts.check()` stayed false; (b) even once loaded, Phaser 4 builds the canvas font string unquoted (`TextStyle._font` joins `fontStyle fontSize fontFamily`), and the canvas `font` shorthand rejects unquoted multi-word families, so the assignment fell back to `10px sans-serif`. Fixed in `PreloadScene` (await `document.fonts.load` before starting the menu) and by passing the quoted family `'"Press Start 2P"'` in `MainMenuScene` and `HUD`. Re-verified after the fix: the font is loaded before the menu draws and the zoomed title and HUD are the pixel face. The smoke test now asserts the font is loaded at the menu (T3). Screenshot: `main-menu-desktop-1440-font-bug.png` (before), `main-menu-desktop-1440.png` + `zoom-title.png` (after).

### Nits

1. **Game scene (desktop): the pause button's pressed state is barely visible (G19).** The pressed fill is `ink` `#262b33` on the `ui-bg` `#2b2f3a` bar — a near-imperceptible difference. The state change itself works (verified via the `data-game-status` seam and the captured frame), but a player would not notice the press. Screenshot: `pause-pressed-desktop-1440.png`.

### Looked right

- Main menu (desktop): title and accent `Play` button with 2px ink border, centered on the page background; letterbox bars are the page-bg token; crisp, no smoothing (V2, V4, V7).
- Game scene (desktop): HUD bar `ui-bg` with 2px ink bottom border; health/currency/wave left to right; two-bar pause glyph top-right; ground, tan path with two right-angle turns, 48×48 tower off the path, circular enemy on it — all matching the V2 tokens with 2px ink outlines (G4–G10, G16–G18).
- Rotate prompt (mobile portrait): full-screen `ui-bg` overlay, centered "Please rotate your device" in the pixel face; the canvas is not CSS-rotated (transform `none`); the prompt hides automatically when the viewport becomes landscape and the scene is preserved (G21).
- Quality: zero console errors and zero page errors on every page; zero requests to anything outside the machine, fonts included (Q2, Q3).
