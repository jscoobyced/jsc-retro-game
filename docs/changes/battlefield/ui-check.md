# UI check: battlefield

## UI check of http://localhost:5173

Checked: none in a browser by the `ui-check` agent — no browser automation exists in this session (no browser MCP server is connected, and the tool catalog has no browser, screenshot, click, evaluate, or console tool). The agent stopped per its protocol; it confirmed the app is alive (HTTP 200, correct title, local-only scripts) and that the check must be done manually (see also `docs/STATUS.md`, Harness).

Screenshots: none from the agent.

### Broken

1. **Environment, all pages: the ui-check cannot run in a browser here.** No browser automation tool exists in the session. This is a harness gap, not an app defect. Everything on the agent's checklist was therefore run manually (below); no app defect was found.

### Off-brand

Not checked by the agent — no browser available.

### Nits

None.

### Looked right

Not checked by the agent — no browser available.

## Manual substitute (parent session, Playwright + headless Chromium)

Because the agent cannot drive a browser in this environment, the same checklist was executed manually with a Playwright script (headless Chromium via the browser bridge documented in `docs/STATUS.md`, `hasTouch` context, 960×540 design coordinates scaled from the canvas bounding box).

Checked: main menu; the game scene before a wave; a wave in progress (5 enemies, button disabled); the paused state with a wave already started; the Start Wave button's pressed state (400 ms real touch hold); wave completion (button re-enabled, wave counter at 2); resize mid-wave at 1280×720; a long-press start at 1280×720; the menu after a mid-wave refresh; the rotate prompt at 375×812; the tiny 320×180 and odd 501×333 viewports. Light mode only — the product has no dark mode.

Screenshots: `.screenshots/battlefield-menu-960.png`, `battlefield-960.png`, `battlefield-wave-active-960.png`, `battlefield-paused-960.png`, `battlefield-pressed-button-960.png`, `battlefield-wave-disabled-button-960.png`, `battlefield-wave-complete-960.png`, `battlefield-rotate-prompt-375.png`, `battlefield-wave-resized-1280.png`, `battlefield-long-press-1280.png`, `battlefield-after-refresh-960.png`, `battlefield-tiny-320.png`.

### Broken

None (the environment gap above is the only broken item).

### Off-brand

None.

- Palette: all ten V2 tokens render as specified — `ground` field, `path` band, `ground-shadow` terrain clusters in the single shadow tone, `tower`/`enemy` placeholders, `ui-bg` HUD bar and rotate overlay, `ui-text` labels, `accent` buttons. The `GROUND_SHADOW` constant is pinned to the V2 table by `tests/unit/constants.test.ts`.
- Typography: Press Start 2P confirmed loaded via `document.fonts.check` before any canvas text draws; title, HUD labels/values, and button labels all render in the pixel font; all values are integers (G20, V5).
- Outlines and surfaces: 2px `ink` outlines on the path band, tower, enemy, and buttons; the HUD bar is `ui-bg` with a 2px `ink` bottom border; no gradients, blur, or single-edge borders (V6, V7).
- Start Wave button: all three G34 states verified on screen — normal (`accent` fill, `ink` label), pressed (darker fill, 2px down-shift, held while a real touch is down), and disabled while a wave is active (`ui-bg` fill, `ui-text` label). It sits to the left of the pause button (G16, G32).
- Enemy and health bar (G26): 32×32 `enemy`-token circle with a 2px `ink` outline and, 8px above, the 32×8 bar — `ink` border, `ui-bg` track, `accent` fill (full; nothing deals damage this phase).
- The battlefield matches the chosen mockup (`docs/mockups/battlefield/chosen-design-battlefield.png`): same four-turn serpentine, dark entrance notch at the left edge, exit base square at the right edge, tower off the path at top-left, sparse terrain clusters.
- Rotate prompt (G21): full-screen `ui-bg` overlay with the centered "Please rotate your device" over the live game at 375×812; the game and its wave state are preserved behind it, and the prompt hides automatically when the viewport returns to landscape.
- Crisp pixel rendering at 960×540, 1280×720, 320×180, and 501×333 (Q4); the canvas fills the viewport exactly (FIT letterbox, A8) and the whole map stays visible at 320×180.
- No console errors or page errors across the entire manual session (Q2). Nothing loads from outside the machine (Q3: no external URLs in the served HTML or the source).

### Nits

1. At the 320×180 viewport, `document.body.scrollHeight` reports 184 against the 180 viewport. Inert: the page is `overflow: hidden`, `document.documentElement.scrollHeight` is exactly 180, the canvas rect is exactly 320×180, and nothing is clipped or scrolled (see `battlefield-tiny-320.png`).

### Looked right

The main menu (title + Play on the page background, pixel font, `accent` primary button), the empty battlefield before a wave, a wave in progress, the paused state, the pressed button state, wave completion, and the post-refresh menu all match the design system and the spec.
