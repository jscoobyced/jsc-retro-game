# UI check: upgrades

## UI check of http://localhost:5173

Checked by the `ui-check` agent: it ran at the Test stage and reported that it cannot complete the check in this environment — "no browser-automation tool in this session … no page was opened and no state was examined; the check must be done manually (or re-run as the ui-check subagent in an environment where the browser tool is configured, per the Harness note in docs/STATUS.md)." The check was completed by the manual substitute below.

Screenshots: the twenty-seven captures of the Test-stage manual walkthrough — `a01`–`a14` (upgrade happy path + new-enemy waves, 1280×720), `b01`–`b07` plus the `b02` banner frame (brute + blocked-hit markers, 1280×720), and `d01`–`d03` (the 812×375 phone landscape and 320×180 tiny viewports with their menu and in-game frames, and the 375×812 portrait rotate-prompt frame) — a throwaway Playwright script in /tmp/opencode against the 5173 dev server, `hasTouch`, design coordinates scaled from the canvas bounding box, waiting only on the `#app` seam attributes. Saved in /tmp/opencode/shots (scratch, not committed).

### Broken

1. **Environment, all pages: the ui-check agent has no browser tool in this session** and opened no page. Harness gap, not an app defect. Completed by the manual substitute below (a live Playwright walkthrough of all four runs); no app defect was found there.
2. **Environment, walkthrough run C, first attempt: the throwaway script used a square 800×800 viewport**, which matches `orientation: portrait` in Chromium (empirically: `matchMedia('(orientation: portrait)')` was true and `elementFromPoint` at every battlefield tap returned the prompt div), so the G21 rotate prompt — by design — covered the screen and no battlefield tap registered. Rerun at 1024×768 (landscape, still vertically letterboxed, so the letterbox probe survives) → PASS. Not an app defect; the prompt doing its job is what blocked the taps.

### Off-brand

None. Every visible token matches the V2 palette (ground, path, `ui-bg` HUD/dock/panel, `ui-text`, `accent`, `ink`, `enemy`). The HUD, the dock card, the valid ghost (50% fill, 2px accent outline + check), the upgrade panel in all three mockup states (Now/Next columns, gold Upgrade, padlocked Upgrade, "–"/"Max"), the "Wave N cleared" and "New enemy: X" banners, the bounty/Blocked chips, and the enemy silhouettes seen (basic circle, runner arrow, brute block with its armor plate) match their chosen mockups (`docs/mockups/hud/`, `placement/`, `upgrade-panel/`, `enemies/`, `feedback/`). Both banners sit exactly on the feedback mockup's surface — `.banner { left: 416px; top: 58px; width: 240px; height: 36px }` = center (536,76) — which G68 names as the chosen design for both banner kinds (G58, G81); the panel's level values match `src/game/data/tower.ts` digit for digit (50/150/1.0 → 75/175/1.2 → 110/200/1.5, costs 60/90).

### Nits

1. **Mockup discrepancy (docs, not code): the enemies mockup also sketches the new-enemy banner top-left** (`left: 16px; top: 56px`), while the feedback mockup's banner is center-right. G81 defers to G68's feedback convention, so the feedback mockup governs and the code (center (536,76)) is correct; the enemies mockup's banner position is a sketch inconsistency.
2. **The brute's armor plate never faces its direction of travel** — it is drawn at the sprite's local +x (its front at the entrance) and never rotates, so on the leftward second band it rides the back. G78 requires only "a visible armor plate"; the enemies mockup's comment ("front edge, moving left along the second band") is a sketch note, not a spec line. Cosmetic; a fix would need per-segment rotation.
3. **Behind the portrait rotate prompt (square viewport), some taps still reach the game**: Phaser's `inputWindowEvents` (on by default) forwards touches whose target is not the canvas, so the dock card and the menu still respond while battlefield taps do not. On a real portrait device the prompt's message is to rotate, so the exposure is limited.
4. **The swarm silhouette (G78) was never seen** — the walkthrough stops at wave 3; the swarm first spawns in wave 4 (`src/game/data/waves.ts`). Evidence gap, not a defect claim.

### Looked right

- `a01`/`a02`: fresh game — "Lives 100 / Currency 100 / Wave 1/8 · Ready", gold Start Wave, pause glyph, meander path with marked entrance and exit, dock card "Basic Tower / Cost 50 / Steady single-target damage." (G12, G16, G38, G67.)
- `a03`/`a04`: valid ghost with its accent outline + check (G39); tower placed, currency 100 → 50 (G44, G47), one level pip under the tower (G75).
- `a05`: first defeat — burst and bounty, currency 50 → 60 (G52, G60).
- `a06`/`a07`: upgrade panel at level 1 and 2 — Now 50/150/1.0 → Next 75/175/1.2, Cost 60, gold Upgrade; Now 75/175/1.2 → Next 110/200/1.5, Cost 90 (G71, G74).
- `a07`/`a08`: unaffordable upgrade — Upgrade dimmed with the padlock glyph at Currency 0; two taps change nothing (seam-verified) (G48, G74).
- `a09`: "Wave 1 cleared" banner under the HUD, "Wave 2/8 · Ready" (G58, G68).
- `a10`: "New enemy: Runner" banner at center (536,76) with runner arrows on the path (G81, G78).
- `a11`/`a14`: "Wave 2 cleared" banner frame; after wave 2 "Wave 3/8 · Ready", currency 4 = 100 − 50 (tower) − 60 (L2) − 90 (L3) + 4×10 (basics) + 8×8 (runners) (G58, G60).
- `a12`/`a13`/`a14`: max-level panel — Now 110/200/1.5, Next "–", "Max", three pips; the max-level tap changes no level and deducts nothing (seam-verified) (G74, G75).
- `b01`–`b07`: wave 3 — four brutes (blocks with the armor plate on their leading edge, health bars) alongside basic circles; the L1 tower's hits land as "Blocked" chips on the path (G77, G79); "+10" bounty chips (G68); "New enemy: Brute" banner (G81).
- `d01`: 812×375 phone landscape — the full game letterboxed horizontally, HUD and dock legible at phone size (Q1).
- `d02`: 320×180 tiny — the game still renders and plays (Q1).
- `d03`: 375×812 portrait — the rotate prompt covers the screen with "Please rotate your device" (G21).

## Manual substitute (Test stage, live walkthrough)

Because the agent has no browser tool here, the checklist was completed by a live Playwright walkthrough of the running app (not a screenshot-only review): four runs — A "upgrade happy path + new-enemy waves" (66.5 s), B "brute + blocked-hit marker" (71.7 s), C "break attempts" (43.7 s), D "mobile viewports" (17.0 s) — zero console/page errors in every run. Run C covers the unhappy paths: letterbox tap (no-op), HUD-corner tap (no-op, G35), Escape cancels placement (G41), foreign keys (no state change), double card tap, rapid card/Cancel ×5 (clean exit), the fractional tap (367.5,79.5) placing exactly one tower, a mid-wave refresh (fresh menu) and the back button (to the menu). The unaffordable-upgrade and max-level tap probes (no state change) ran in run A. Every claim above rests on the `#app` seam attributes read at each step (full logs: /tmp/opencode/walkthrough4.log, /tmp/opencode/walkthrough3.log). The same code passed the full `pnpm check` green and the full e2e (six specs, including upgrades) green via the browser bridge documented in `docs/STATUS.md`.
