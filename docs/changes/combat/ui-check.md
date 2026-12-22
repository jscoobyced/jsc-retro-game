# UI check: combat

## UI check of http://localhost:5173

Checked: main menu; fresh game scene (HUD Health 100 / Currency 100 / Wave 1, gold Start Wave, pause, meander path, dock card "Basic Tower / Cost 50"); two towers placed (unaffordable card); wave running (enemies with health bars, projectiles with trails, muzzle flash, defeat burst); selected tower (accent outline + range circle, dock info "Level 1 · Damage 50 · Range 150 / Speed 1/s"); wave complete (Start Wave re-enabled); valid placement ghost; paused mid-wave; after refresh; scaled 1000×800; rotate prompt at 375×812 (G21); tiny 320×180. No light/dark mode exists (fixed dark palette, no theme toggle).

Method: this session has no browser-automation tool (none in the tool catalog), so it did not drive the app and could not read the console, the network, or computed styles itself. It verified the app answers HTTP 200 at http://localhost:5173, then did a screenshot-only review of all eighteen `combat-*` screenshots of the parallel manual run in `.screenshots/` (all existed by the time it ran, including the pause-probe frame and the mockup capture) against `docs/specs/game.md` (G1–G53), `docs/specs/visual-design.md` (V1–V9), the design-system skill, and the chosen mockup HTML. Q2 (no console errors) and Q3 (nothing loaded externally) rest on the manual run's record, not on this check. (see also `docs/STATUS.md`, Harness).

Screenshots: `combat-menu-960.png`, `combat-fresh-960.png`, `combat-towers-placed-960.png`, `combat-ghost-valid-960.png`, `combat-mid-1-960.png`, `combat-mid-2-960.png`, `combat-mid-3-960.png`, `combat-defeat-burst-960.png`, `combat-tower-selected-960.png`, `combat-wave-done-960.png`, `combat-paused-midwave-960.png`, `combat-after-refresh-960.png`, `combat-scaled-1000.png`, `combat-fractional-tap-960.png`, `combat-input-probes-960.png`, `combat-rotate-375.png`, `combat-tiny-wave-320.png`, `combat-mockup-960.png` (the chosen Mockup 2 "Spark" capture).

### Broken

1. **Environment, all pages: the ui-check cannot run in a browser here.** No browser automation tool exists in the agent session. This is a harness gap, not an app defect. Everything on the agent's checklist was therefore run manually (below); no app defect was found there.

### Off-brand

None. Every visible token matches the V2 palette (ground, path, ui-bg HUD, ui-text labels, accent buttons with ink labels, tower, enemy); the pixel font reads as the bundled Press Start 2P in the HUD crops; the combat feedback layer matches Mockup 2 — 8×8 ui-text projectile with the two 4×4 ink-50% trail squares, the 6×6 accent muzzle flash at the firing tower's edge, the small enemy/ui-text defeat burst — and the HUD, dock, padlock card and range circle match their chosen mockups.

### Nits

1. **Game scene, wave running: the hit flash (G53) is not captured in any in-game screenshot** — it is one frame, so only the mockup reference shows the ui-text-filled enemy and accent spark; its in-app appearance is unverified by this evidence.
2. **Dock, unaffordable: the padlock covers part of the "Cost 50" line** (`combat-towers-placed-960.png`) — carried over from the purchase change, the chosen mockup's own geometry, unchanged.

### Looked right

- Main menu (960): title and gold Play button with ink label, unchanged, consistent with the previously verified state.
- Fresh game scene (960): HUD values 100/100/1, gold Start Wave with ink label, pause button as `ui-bg`/2px `ink`/ui-text glyph (confirmed in `HUD.ts` and the mockup CSS), meander path with entrance notch and exit base per the chosen centerline, dock card "Basic Tower / Cost 50" with Cancel.
- Two towers placed: currency 100 → 0, card dimmed 50% with the padlock glyph (G48).
- Wave running (960 and 320×180): red circle enemies with ink-outlined, accent-filled health bars that deplete; Start Wave disabled (`ui-bg` fill, ui-text label); projectiles with trails and the muzzle flash visible; defeated enemies burst and vanish; at 320×180 everything fits the viewport with no overflow.
- Selected tower: 2px accent outline 4px clear, stroke-only accent range circle (150) clipped under the HUD bar as the spec says, dock switched to the info display with all five values.
- Wave complete: "Wave 2", Start Wave re-enabled (gold), battlefield empty of enemies.
- Placement ghost (valid): 50%-opacity ghost, accent outline and check, card border switched to accent.
- Paused mid-wave: enemies frozen; the pause button shows its normal style after the press releases — accent fill with ink glyph only while held, as verified at mvp.
- After refresh: back to a fresh main menu (state is in-memory, per spec).
- Scaled 1000×800: FIT letterbox in `page-bg`, pixels stay crisp.
- Input probes: no broken or half-drawn state, no tower created by the probes.

## Manual substitute (parent session, Playwright + headless Chromium)

Because the agent cannot drive a browser in this environment, the same checklist was executed manually with a Playwright script (headless Chromium via the browser bridge documented in `docs/STATUS.md`, `hasTouch` context, 960×540 design coordinates scaled from the canvas bounding box, waiting only on the `#app` seam attributes). All 21 checks passed; zero page/console errors, and nothing loaded from outside the machine, in every section.

Checked: the main menu; the fresh game (currency 100, 0 towers, no placement); the two tower placements (currency 100 → 50 → 0, the card turning unaffordable); the wave start (to-spawn 5 → 4 on the first tick); three mid-combat frames with both towers firing (the 6×6 muzzle flash and the 8×8 projectile with its two trail squares on screen); the defeat burst captured at defeated=2; the wave complete (defeated 5, escaped 0, Start Wave re-enabled, Wave 2); the pause mid-wave (a 3-second pause froze the wave seams — defeated 0→0, active 3→3, to-spawn 2→2 — and the wave completed 5/0 on resume); the ugly-input probes — a card double-tap (mode toggled off, nothing placed, no deduction), foreign keys (no state change), an Escape cancel (no deduction), the fractional design-coordinate tap (400.7, 80.3 → one snapped placement, 100 → 50), a tap on the HUD bar in placement mode (nothing placed, mode kept — G35), three rapid card mashes (odd count ends active, no corruption), an 800 ms long press on the card (one toggle), and the off-canvas letterbox tap at 1000×800 (no effect, no crash); the mid-wave refresh (lands on the main menu — no persistence); the browser back button mid-wave (back left the page to `about:blank` — headless Chromium's own history behavior for an unrouted SPA; forward returned to a fresh menu, no persistence, no crash); the tower selection mid-combat (range circle plus the "Level 1 · Damage 50 · Range 150 / Speed 1/s" info display, dismissed by an empty-terrain tap); the rotate prompt at 375×812 (G21); and the tiny 320×180 viewport with a wave running (combat proceeds, no overflow). Light mode only — the product has no dark mode.

Screenshots: `combat-menu-960.png`, `combat-fresh-960.png`, `combat-towers-placed-960.png`, `combat-ghost-valid-960.png`, `combat-mid-1-960.png`, `combat-mid-2-960.png`, `combat-mid-3-960.png`, `combat-defeat-burst-960.png`, `combat-tower-selected-960.png`, `combat-wave-done-960.png`, `combat-paused-midwave-960.png`, `combat-after-refresh-960.png`, `combat-scaled-1000.png`, `combat-fractional-tap-960.png`, `combat-input-probes-960.png`, `combat-rotate-375.png`, `combat-tiny-wave-320.png`, `combat-mockup-960.png`.

### Broken

None. The back-button behavior is an environment artifact (headless Chromium's `goBack()` on an SPA without routing lands on `about:blank`), not an app defect; the app's own contract — no persistence, no crash — held in both directions.

### Off-brand

None. The mid-combat frames match Mockup 2 "Spark" in `docs/mockups/combat/chosen-design.html` (rendered as `combat-mockup-960.png`): the 8×8 `ui-text` projectile with its two 4×4 `ink` 50%-opacity trail squares, the 6×6 `accent` muzzle flash at the firing tower's edge, and the small defeat burst, all visible in `combat-mid-1/2/3-960.png` and `combat-defeat-burst-960.png`. The one-frame hit flash (G53) is not captured in any still — see the agent's nit 1. The health bar depletes in proportion to health — pixel-verified in `combat-mid-2-960.png` (gold run 14px of a 30px bar ≈ 50% after one 50-damage hit on a 100-hp enemy, G26, G52). The selected tower shows the gold outline 4px clear, the stroke-only range circle clipped under the HUD bar, and the dock info display with all five values read from the configuration (G42, G36 — the new damage 50 value).

### Nits

None new. (The agent's two nits carry over: the hit flash is a one-frame effect absent from every still, and the padlock-over-cost-line overlap is the mockup's own geometry.)

### Looked right

The main menu, the fresh game, both towers placed with the unaffordable card, the three mid-combat frames with the combat feedback, the defeat burst, the wave-complete state, the tower selection mid-combat, the pause mid-wave (frozen battlefield, Start Wave in its disabled `ui-bg` state), the valid ghost, the fractional tap, the input probes, the post-refresh menu, the scaled 1000×800 and tiny 320×180 viewports, and the rotate prompt all match the design system, the spec, and the chosen mockup. No console errors or page errors across the entire manual session (Q2); nothing loads from outside the machine (Q3).
