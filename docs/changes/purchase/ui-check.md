# UI check: purchase

## UI check of http://localhost:5173

Checked: none in a browser by the `ui-check` agent — no browser automation exists in this session (no browser MCP server is connected, and the tool catalog has no browser, screenshot, click, evaluate, or console tool), and there is no shell in the agent session to run the Playwright bridge. The agent stopped per its protocol; it confirmed the app serves at http://localhost:5173 (page title "JSC Tower Defense"; the game has no sign-in) and did a screenshot-only review of the eight of the twenty listed screenshots that existed when it ran — the manual walkthrough below ran in parallel and wrote the other twelve after the agent's folder snapshot, so all twenty exist for this report. (see also `docs/STATUS.md`, Harness).

Screenshots: `purchase-menu-960.png`, `purchase-fresh-960.png`, `purchase-ghost-valid-960.png`, `purchase-ghost-invalid-960.png`, `purchase-one-purchase-960.png`, `purchase-two-purchases-960.png`, `purchase-unaffordable-card-960.png`, `purchase-info-unaffordable-960.png` (the other twelve, including both depth-fix shots, were written by the manual run after the agent's snapshot and are judged below).

### Broken

1. **Environment, all pages: the ui-check cannot run in a browser here.** No browser automation tool exists in the agent session. This is a harness gap, not an app defect. Everything on the agent's checklist was therefore run manually (below); no app defect was found there.

### Off-brand

None in the agent's eight screenshots — the palette, the pixel font and the chosen mockups match; exact color tokens and the 50% opacity are not verifiable without computed styles (the manual run's screenshots are consistent with them, judged below).

### Nits

1. **Unaffordable card, 960×540: the padlock covers part of the "Cost 50" line (the "t" sits under the lock body).** The lock is card-centered per G48 and the chosen mockup (`docs/mockups/purchase/chosen-design-purchase.png`) shows the same overlap, so it is by design; noting only that the cost line is the one line a padlock ideally shouldn't hide. Screenshot: `purchase-unaffordable-card-960.png`.

### Looked right

- Main menu (`purchase-menu-960.png`): pixel-font title and gold Play button, unchanged from previously verified states.
- Fresh game (`purchase-fresh-960.png`): HUD reads Health 100 / Currency 100 / Wave 1 with gold Start Wave and pause glyph; meander path; dock card shows icon, name, "Cost 50", short description, with Cancel beside it (G38).
- Valid ghost (`purchase-ghost-valid-960.png`): card border switched to accent, ghost cell with gold check on valid ground, currency still 100 (G39).
- Invalid ghost (`purchase-ghost-invalid-960.png`): dashed outline with red cross on the path, placement mode still active, currency 50 (G40, G41).
- After 1 purchase (`purchase-one-purchase-960.png`): one tower placed, currency 100 → 50, card back to the affordable ink-border state (G44, G45).
- After 2 purchases (`purchase-two-purchases-960.png`): two towers, currency 0, card dimmed with padlock — exactly two purchases (G47).
- Unaffordable card (`purchase-unaffordable-card-960.png`): dimmed contents with the centered padlock (light body, dark keyhole, shackle above) — matches the chosen-design mockup; state carried by glyph plus dimming, not color alone (G48, V3).
- Selected tower (`purchase-info-unaffordable-960.png`): gold selection outline, stroke-only gold range circle at ~120 radius, dock switched to "Basic Tower / Level 1 · Damage 10 · Range 120 / Speed 1/s" (G42, G36).

**Depth fix (HUD bar and dock render above the battlefield): not verifiable from the agent's eight screenshots** — neither of its two evidence shots existed at snapshot time, and `purchase-info-unaffordable-960.png`'s circle never reaches the bar or the dock, so it proves neither clipping nor drawing over. The manual run captured and judged both (below).

## Manual substitute (parent session, Playwright + headless Chromium)

Because the agent cannot drive a browser in this environment, the same checklist was executed manually with a Playwright script (headless Chromium via the browser bridge documented in `docs/STATUS.md`, `hasTouch` context, 960×540 design coordinates scaled from the canvas bounding box, waiting only on the `#app` seam attributes). All 20 checks passed; zero page/console errors in every section.

Checked: the main menu; the fresh game (currency 100, 0 towers, no placement); the first purchase (100 → 50, one tower, placement off); the Escape and re-select exits at currency 50 (no deduction); the invalid tap on the path (nothing placed, currency untouched, mode kept) and the Cancel exit; the second purchase (50 → 0) and the unaffordable card (tap rejected — no placement, no ghost, no state change); the information display over the unaffordable card (the padlock never covers it); the range circle of a top-row tower against the HUD bar and of a dock-side tower against the dock (the depth fix, both sides); a wave in progress (five enemies, full health bars, Start Wave disabled) and a mid-wave refresh (lands on the menu — no persistence); the paused state (inert battlefield tap, placement kept, resume); the ugly-input probes — a bar tap, a card double-tap, an idle Escape, foreign keys, a double-tap on valid terrain (one purchase, then the new tower is selected), rapid card/Cancel alternation, and an 800 ms long press on the card (one toggle); the fractional design-coordinate tap (500.7, 455.3 → one snapped purchase); the mouse card-tap path (Q1 regression); the off-canvas letterbox tap at 1000×800; the tiny 320×180 load; the portrait 375×812 rotate prompt; and the browser back button. Light mode only — the product has no dark mode.

Screenshots: `purchase-menu-960.png`, `purchase-fresh-960.png`, `purchase-ghost-valid-960.png`, `purchase-ghost-invalid-960.png`, `purchase-one-purchase-960.png`, `purchase-two-purchases-960.png`, `purchase-unaffordable-card-960.png`, `purchase-info-unaffordable-960.png`, `purchase-range-top-960.png`, `purchase-range-dock-960.png`, `purchase-wave-active-960.png`, `purchase-after-refresh-960.png`, `purchase-paused-960.png`, `purchase-double-tap-selected-960.png`, `purchase-long-press-960.png`, `purchase-scaled-1000.png`, `purchase-tiny-320.png`, `purchase-rotate-375.png`, `mockup-padlock-960.png`, `mockup-card-960.png`.

### Broken

None.

### Off-brand

None. The unaffordable card matches the chosen mockup (`docs/mockups/purchase/chosen-design.html`, rendered as `mockup-padlock-960.png` / `mockup-card-960.png`): the contents dimmed to 50%, the padlock centered on the card — 24×16 `ui-text` body, 2px `ink` stroke, 6×6 `ink` keyhole, `ui-text` shackle with an `ink` outline — the state carried by the lock plus the dimming, never color alone (G48, V3).

- **The depth fix, top side (`purchase-range-top-960.png`):** a tower selected on the top row (center y 64, half its body under the 48px bar) draws its range circle and selection outline; the circle's top passes under the bar and is clipped at the bar's bottom edge — the bar (Health, Currency, Wave, Start Wave, pause) renders fully over the circle. Exactly the spec's battlefield paragraph: the circle of a selected tower near an edge is clipped by the bar rather than drawn over it.
- **The depth fix, bottom-left side (`purchase-range-dock-960.png`):** a tower selected beside the dock draws its range circle across the card and the Cancel button; both render fully over the circle (the information display and the "Cancel" label stay legible), the arc clipped at the dock's edges.
- **Information display over the unaffordable card (`purchase-info-unaffordable-960.png`):** selecting a tower at currency 0 switches the dock to the info display; the padlock is hidden while the display is shown and comes back on dismissal (G42, G48).
- Wave active (`purchase-wave-active-960.png`): five basic enemies with full health bars on the top band; the Start Wave button in its disabled state (`ui-bg` fill, `ui-text` label, G34).
- Paused (`purchase-paused-960.png`): the battlefield frozen; a battlefield tap while paused does nothing (G15, G39); the pressed state shows only while the pointer is down (G19).
- Rotate prompt (`purchase-rotate-375.png`): the full-screen `ui-bg` overlay with the pixel-font message in portrait 375×812 (G21).
- Scaled 1000×800 (`purchase-scaled-1000.png`) and tiny 320×180 (`purchase-tiny-320.png`): the whole map visible, the dock and bar in place, no overflow.
- No console errors or page errors across the entire manual session (Q2); nothing loads from outside the machine (Q3, unchanged from the earlier checks).

### Nits

None new. (The padlock-over-cost-line overlap is the agent's nit 1 — by design, the mockup's own geometry.)

### Looked right

The main menu, the fresh game, both ghost states, both purchases, the unaffordable card against the mockup, the information display, the range circle clipped under the HUD bar and the dock (the depth fix, both sides), the wave, the paused state, the post-refresh menu, the scaled and tiny viewports, and the rotate prompt all match the design system, the spec, and the chosen mockup.
