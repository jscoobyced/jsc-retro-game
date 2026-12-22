# UI check: waves

## UI check of http://localhost:5174

Checked by the `ui-check` agent: the app answers HTTP 200 with the correct title at the Test-stage dev server; it read `docs/specs/game.md`, `docs/specs/visual-design.md`, the design-system skill, the walkthrough log (all four runs: 0 console errors, 0 page errors) and the three chosen mockups. It then started inspecting the captures pixel by pixel (it has no image tools, so it was hand-writing a PNG decoder) and the session died mid-execution — `execute` calls left in `running` state, no report written. This check was completed as the manual substitute below (Deploy stage).

Screenshots: the sixteen `waves-*` captures of the Test-stage manual walkthrough (throwaway Playwright script against the 5174 dev server, 1280×900 viewport → 1280×720 canvas with 90px letterbox, `hasTouch`, design coordinates scaled from the canvas bounding box, waiting only on the `#app` seam attributes).

### Broken

1. **Environment, all pages: the ui-check agent's session died mid-execution** (no image tooling; it ended while decoding capture pixels, before writing a report). Harness gap, not an app defect. Completed by the manual substitute below; no app defect was found there.

### Off-brand

None. Every visible token matches the V2 palette (ground, path, `ui-bg` HUD and dock, `ui-text`, `accent`, `ink`); the HUD, the wave-cleared banner, the end screens, the padlocked card and the feedback chips match their chosen mockups (`docs/mockups/hud/`, `docs/mockups/end-screens/`, `docs/mockups/feedback/`). The wave readout matches G67 exactly — "Wave n/5" with the `accent` progress bar beneath and "N left" while running, "Ready" between waves; the lives readout is labelled "Lives".

### Nits

1. **Two of the sixteen captures are byte-identical duplicates** — `waves-purchase-chip` ≡ `waves-ghost-valid`, and `waves-refresh-midwave` ≡ `waves-menu-after-gameover` (both the main menu). The throwaway script's timing let the valid-ghost hover frame and the mid-wave refresh frame never land. Evidence gap, not an app defect: the ghost's appearance is already established by the placement change (the ghost component is untouched by this change), and the refresh behavior (in-memory state → main menu) is proven by the `menu-after-gameover` capture and the walkthrough's seam-checked back/refresh probes.
2. **The "+10" bounty chip (G68) has no clean frame** — the chip lives 1 s and the capture landed after it was gone. The bounty itself is proven by the seam math (victory run: 100 − 9×50 + 66×10 = 310).

### Looked right

- Fresh HUD (`waves-hud-fresh`): "Lives 100 / Currency 100 / Wave 1/5 · Ready", gold Start Wave with ink label, pause glyph, meander path with marked entrance and exit, dock card "Basic Tower / Cost 50" with its description (G12, G16, G38, G67).
- Invalid ghost (`waves-ghost-invalid`): red-tinted ghost over the path; released without a tower or a deduction (seam-verified in the walkthrough log).
- Two towers / unaffordable (`waves-two-towers`, `waves-unaffordable-chip`): currency 100 → 0 after two purchases — G47's "exactly two towers"; the card dimmed 50% with the padlock glyph (G48); the card tap at 0 currency does nothing — no placement mode, no tower, no deduction (seam-verified).
- Mid-wave (`waves-midwave`): "Wave 1/5" with a partial `accent` progress bar and "5 left" (G67), the Start Wave button disabled, an enemy with its health bar at the entrance (G26), and both "−50" purchase chips (G68) at the two tower positions, still inside their 1 s lifetime (the capture lands ≈1 s after the second placement).
- Wave 1 cleared (`waves-wave1-complete`): the "Wave 1 cleared" banner under the HUD (G68), "Wave 2/5 · Ready", gold Next Wave, currency 50 = 100 − 100 + 5×10 (G58, G60).
- Wave 2 cleared (`waves-wave2-complete`): "Wave 2 cleared" banner, "Wave 3/5 · Ready", currency 0 after the third tower purchase (G60, G62).
- Victory run, early wave 1 (`waves-victoryrun-wave1`): one tower, wave 1 running, currency 60 = 100 − 50 + 10 (one bounty), lives 100 (G60).
- Game over (`waves-gameover`): the battlefield frozen and dimmed, the `ui-bg` panel with its 2px `ink` border, red "Game Over", the Wave / Defeated / Escaped rows and the gold Menu button (G65) — the code renders the same three rows for both end screens (`GameScene.showEndScreen`); the "−10" escape chip (G68) is caught at the exit (G61).
- Victory (`waves-victory`): gold "Victory", "5/5 waves cleared", Defeated 66 / Escaped 0 — the walkthrough's exact seam math (G64, G65).
- Reset (`waves-fresh-after-reset`, `waves-menu-after-gameover`): the Menu button returns to the main menu (G5) and the next game starts fresh — Lives 100 / Currency 100 / Wave 1/5 · Ready (G66).
- All three chosen mockups match the captures (HUD layout and tokens, both end screens, the chip/banner feedback layer).

## Manual substitute (Deploy stage, screenshot review)

Because the agent died mid-execution, the checklist was completed at Deploy: a screenshot-only review of all sixteen `waves-*` captures (the two duplicates noted above) against `docs/specs/game.md` (G5, G12, G16, G26, G29, G32, G36–G39, G44–G48, G54, G57–G68), `docs/specs/visual-design.md` (V2, V3) and the three chosen mockups, plus the chip/banner/end-screen source in `GameScene.ts` where a frame was ambiguous. The dynamic behavior rests on the Deploy runs of `pnpm test:e2e` (5/5 in 46.2 s, including the waves spec; zero page/console errors) and `pnpm build` (green). No app defect was found; the two duplicate captures are an evidence gap, not a defect.
