# UI check: placement

## UI check of http://localhost:5173

Checked: none in a browser by the `ui-check` agent — no browser automation exists in this session (no browser MCP server is connected, and the tool catalog has no browser, screenshot, click, evaluate, or console tool), and there is no shell in the agent session to run the Playwright bridge. The agent stopped per its protocol; it confirmed the app serves at http://localhost:5173 (page title "JSC Tower Defense") and did a static cross-check of the changed placement UI — `ui/TowerSelectionPanel.ts`, `entities/Tower.ts`, the pointer flow in `scenes/GameScene.ts`, the `HUD_BAR_HEIGHT` export in `ui/HUD.ts`, the seams in `src/main.ts` — against the spec (G35–G43, V2–V7), the design system, `docs/ART_BIBLE.md`, and the chosen mockup (`docs/mockups/placement/`). (see also `docs/STATUS.md`, Harness).

Screenshots: none from the agent.

### Broken

1. **Environment, all pages: the ui-check cannot run in a browser here.** No browser automation tool exists in the agent session. This is a harness gap, not an app defect. Everything on the agent's checklist was therefore run manually (below); one real app defect was found there (fixed, below) and no others.

### Off-brand

Not checked by the agent — no browser available.

### Nits

1. **Battlefield (static): the card icon is 36×36; the mockup's is 40×40 — false positive, verified against the mockup.** The mockup's `.card .icon` is a 40×40 SVG _container_ whose visible square is the inner `rect` (36×36, 2px inset). The app draws the visible square 36×36 with a 2px ink stroke centered at (48,490) — the same center and size as the mockup's visible square. No change made.
2. **Battlefield (static): the card description rendered on one line, not the mockup's two — real, fixed in this stage.** The mockup's `.desc` is 150px wide, so "Steady single-target damage." wraps to two lines; `descText` had no wrap set. Fixed with `setWordWrapWidth(150)` in `TowerSelectionPanel.ts`; re-verified by screenshot (`placement-fresh-960.png` now shows the mockup's two-line wrap).
3. **Battlefield (static): the invalid ghost's dashed outline is 6px/4px dash rectangles, not a dashed stroke.** Documented fallback — the installed Phaser 4.3.0 has no `Graphics.lineDash` (plan Risks, `docs/STATUS.md`). The spec's "2px dashed enemy outline" is still carried by shape, not color alone (V3).
4. **HUD (static, pre-existing): the pressed fill `#b8933f` is not in the ten-token palette table** (`HUD.ts:28`, `MainMenuScene.ts:9`). The spec's own component rule "pressed: darker fill" requires a darker fill without a token — spec-level tension, not a placement defect. Left as is.

### Looked right

- No page was visually inspected in this session, so no page is confirmed on screen (see Checked); the states the manual check must cover: menu, fresh battlefield, placement mode (valid/invalid ghost), placed towers, selected tower with range circle, wave active, paused, 320×180, portrait 375×812.
- Static, matches the spec and mockup: the dock geometry (card 230×64 at (16,460), Cancel 88×44 at (254,470), 8px gap, 16px bottom margin); the card surface and the ink→accent border switch on placement (G38, V2); the ghost — 50% tower fill, 2px accent outline + ui-text check using the mockup's exact polyline, dashed enemy outline + enemy cross, 16px grid snap, never interactive so it cannot block input (G39, V3, V4); the placed tower (48×48, 2px ink outline, G37); the selection (2px accent outline computed 4px clear, stroke-only accent range circle, radius 120, world coordinates, shown/hidden only on selection change, G42 — the `add.circle` fill-argument trap is avoided at `Tower.ts:35`); the information display with all five fields from the config (G42); the HUD-bar and dock exclusion and the `PLAYING`-only gate (G35, G39); the Escape exit (G39); the HUD stats and buttons at the mockup's positions (G16–G20); the rotate prompt overlay (G21). Every color in the changed UI is one of the ten palette tokens; the pixel font is bundled and quoted, with the system sans-serif only on the description and information lines (V5).
- Recorded in `docs/STATUS.md`, not re-run in this session: the builder's placement e2e through the browser bridge (3 passed, 38.3 s, zero page/console errors) and the 60+ check manual walkthrough covering every state above, with zero page/console errors.

## Manual substitute (parent session, Playwright + headless Chromium)

Because the agent cannot drive a browser in this environment, the same checklist was executed manually with Playwright scripts (headless Chromium via the browser bridge documented in `docs/STATUS.md`, `hasTouch` context, 960×540 design coordinates scaled from the canvas bounding box, waiting only on the `#app` seam attributes).

Checked: the main menu; the fresh battlefield with the dock; placement mode with the valid ghost (accent outline + check) and the invalid ghost over the path and off-field; a placed tower; a second placed tower; the selected tower with its range circle and information display; switching the selection to the second tower; dismissal on empty terrain; a wave in progress; mid-wave placement; wave completion (currency 100, 5/5 escaped); the paused state with placement mode active and a battlefield tap; the mouse-click path (card tap and placement); 1280×720 scaled placement; the tiny 320×180 placement; resize back to 960×540 with a placement; and the break attempts — card double-tap, double-tap on valid terrain, foreign keys, an off-canvas pointer, the browser back button, a mid-wave refresh, the portrait 375×812 rotate prompt, rapid card/Cancel alternation, and a long-press placement. Light mode only — the product has no dark mode.

Screenshots: `.screenshots/placement-menu-960.png`, `placement-fresh-960.png`, `placement-ghost-valid-960.png`, `placement-ghost-invalid-path-960.png`, `placement-ghost-invalid-offfield-960.png`, `placement-placed-960.png`, `placement-invalid-path-960.png`, `placement-invalid-overlap-960.png`, `placement-two-towers-960.png`, `placement-selected-tower1-960.png`, `placement-selected-tower2-960.png`, `placement-deselected-960.png`, `placement-wave-active-960.png`, `placement-midwave-placed-960.png`, `placement-wave-complete-960.png`, `placement-paused-placing-960.png`, `placement-mouse-ghost-960.png`, `placement-mouse-placed-960.png`, `placement-scaled-1280.png`, `placement-scaled-placed-1280.png`, `placement-tiny-320.png`, `placement-resized-placed-960.png`, `placement-double-tap-selected-960.png`, `placement-ugly-pointer-960.png`, `placement-after-refresh-960.png`, `placement-rotate-375.png`, `placement-long-press-960.png`.

### Broken

1. **Selected tower: the range circle rendered as a solid black disc instead of a stroke-only accent circle (G42).** Root cause: in the installed Phaser 4.3.0, `add.circle`'s fourth argument is the fill color, and `Tower.ts` passed `0` (opaque black). Fixed by dropping the argument (no fill); `pnpm check` re-run green and the selection re-captured — `placement-selected-tower1-960.png` now shows the 2px accent stroke, radius 120, centered on the tower, no fill, and the circle moves with a selection switch. No other defect found.

### Off-brand

None after the two mockup fixes recorded in the agent's Nits (the description wrap; the icon nit was a false positive).

- The dock matches the chosen mockup (`docs/mockups/placement/chosen-design-placement.png`): card 230×64 at the bottom-left with the 36×36 tower icon, "Basic Tower", "Cost 50", and the two-line description; Cancel 88×44 beside it; the card's border switches from `ink` to `accent` while placement mode is active.
- The ghost: 50%-opacity `tower` fill snapped to the 16px grid; valid state is the 2px `accent` outline with the `ui-text` check (the mockup's exact polyline); invalid state is the 2px dashed `enemy` outline (dash rectangles — documented fallback) with the `enemy` cross. Both states are distinguishable without color (V3, G39).
- The placed tower: 48×48 `tower` square with a 2px `ink` outline, distinct from the terrain (G37, V4); the selected tower adds the 2px `accent` square outline 4px clear (G42).
- The information display: name, level, damage, range, and attack speed from the config, system sans-serif at 11px like the mockup's description (G42).
- Currency stays at 100 after every placement (intent SC7 — no economy this phase); the HUD, Start Wave, pause, spawning and enemy movement are unchanged from the battlefield stage.
- The rotate prompt (G21) shows over the game in portrait 375×812 and hides on rotate back; crisp pixel rendering at 960×540, 1280×720, and 320×180 with the whole map visible at the tiny size (Q4).
- No console errors or page errors across the entire manual session (Q2); nothing loads from outside the machine (Q3, unchanged from the mvp check).

### Nits

None new. (The pre-existing pressed-fill token tension is recorded in the agent's Nits.)

### Looked right

The main menu, the fresh battlefield with the dock, the valid and invalid ghost states, the placed and selected towers (range circle after the fix), the mid-wave placement, wave completion, the paused state with an inert battlefield, the scaled and tiny viewports, the post-refresh menu, and the rotate prompt all match the design system, the spec, and the chosen mockup.
