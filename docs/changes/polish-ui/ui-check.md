# UI check: polish-ui

## UI check of http://localhost:5173

Checked: nothing live. When the agent ran, the connection to http://localhost:5173 was refused (the dev server was not up yet), and the session's tool catalog has no browser-automation tool.

Method: no browser-automation tool exists in the agent session (none in the tool catalog), so it could not drive the app, read the console, or take screenshots itself, and its attempt to reach http://localhost:5173 was refused (the dev server was not started when it ran). It therefore verified nothing about the running app; it read the specs (`docs/specs/game.md`, `docs/specs/visual-design.md`, `docs/specs/testing.md`), the chosen mockup (`docs/mockups/polish-battlefield/chosen-design.html`), the art record (`docs/ART_BIBLE.md`) and the screenshots of the manual run below. Q2 (no console errors) and Q3 (nothing loaded externally) rest on the manual run's record, not on this check. (See also `docs/STATUS.md`, Harness.)

### Broken

1. **Environment: the ui-check cannot run the app here.** The agent session has no browser-automation tool, and the app's connection was refused when it ran. This is a harness gap, not an app defect. Every check on the checklist was therefore run manually (below); no app defect was found there.

### Off-brand

None — not assessed from the live app (the agent had no live access). The static read of the spec, the chosen mockup and the art record found no contradiction among them.

### Nits

None.

### Looked right

Nothing verified live (the agent had no access to the app).

## Manual substitute (parent session, Playwright + headless Chromium)

Because the agent cannot drive a browser in this environment, the same checklist was executed manually with Playwright scripts (headless Chromium via the browser bridge documented in `docs/STATUS.md`, `hasTouch` context, 960×540 design coordinates scaled from the canvas bounding box, waiting only on the `#app` seam attributes). The scripts live in `.screenshots/` (`walk3.mjs`, `verify-visuals.mjs`, `pixel-sample2.mjs`, `terrain-check.mjs`, `shots-final.mjs`, `shots-chips.mjs`). Zero page/console errors in every section, and nothing loaded from outside the machine.

Checked: a full waves 1–4 playthrough with the two towers (31-w1-_, 33-w2-_, 34-brute-_, 35-swarm-_): the four walk loops, the flip on the left-facing segments, the tower level sprites L1→L2→L3, the one-shot attack with recoil, the projectile with its trail, the spark, the defeat explosion — the economy exact against the model (wave 1: 5 defeated → 50; wave 2: 8 → 114; L2 A → 54; L2 B mid-wave → 4; wave 3: 7 defeated / 3 escaped → 25 lives; wave 4: 14 → 176; L3 A → 86). The wave-3 split is the model's expectation, not a stall: one L1/L2 tower cannot hold wave 3 (brute 900 HP, armor 50 — L1 does 0, L2 does 25 per hit). Every G68 feedback marker in its brief life: the buy chip "−50" (63-chip-buy), the upgrade chip "−60" with the "Now / Next" panel and the locked L3 button (64-chip-upgrade), the bounty "+10" (31-w1-08, 64), the escape chip "−10" in the enemy tone at the exit (66-wave1-cleared-escape), the "Blocked" chip (52-blocked-a..d), the "Wave 1 cleared" banner (64, 66), the "New enemy: Runner" banner (50-banner-w2-a..c), and the unaffordable card — dimmed plus padlock (06, 31-w1-08) — with its tap response (no double buy, the walk3 probe). The G82 walk and flip: the basic bug left-facing on the left-facing segment with four bugs in stride (65-bug-left), the brute's plate facing its travel direction (34-brute-10 right vs 34-brute-17 left), the runner and swarm walks (33-w2-_, 35-swarm-_). The G83 attack playback: 60 samples at 250 ms over a firing burst (51-recoil-*) — 49 of 60 the idle frame (the mode), pure recoil frames at samples 11, 17 and 52 with the muzzle flash in an 80-px diff region; the idle-vs-recoil side-by-side (53-recoil-idle-vs-frame) shows the tilted barrel and the flash. The G75 pips, pixel-verified: L1 one accent + two ui-bg (41-pips-a-l1), L2 two + one (41-pips-a-l2), L3 three accents (41-pips-a-l3), tower B at L2 (41-pips-b-l2). The G84 level sprites: L1 (05), L2 (12, 32), L3 (36, with the panel's "Max" state). The G74 panel in all three button states: affordable (11), locked (25, 64), max (36), the values reading off the configuration (DMG 75/110, RNG 175/200, SPD 1.2/1.5, Cost 90 in 64). The G67 HUD readout: "Wave n/8", the accent progress bar, "N left" / "Ready" and the "Lives" label (31-w1-08, 65, 66). The G32 label: "Start Wave" before and during the first wave (02, 60, 63, 65) and "Next Wave" once a wave has completed (62, 64, 66) — the label switches at completion (G58). The terrain: all 15 tufts and pebbles (9 + 6) pixel-identical at the chosen design's coordinates (terrain-check.mjs, the single `ground-shadow` tone `#3f6649`, the (730,452) ink overlap present in both). The idle battlefield with the two towers (60-idle-2towers), the valid/invalid ghost (03, 04), the phone viewports (23, 24), the rotate prompt (22), the pause (40-pause-paused/playing, 21). The break attempts (walk3 part B): card double-tap (no double buy), terrain double-tap (one tower), double-tap on the locked Upgrade (level stays 1), tap while paused (no placement), HUD tap (no placement), letterbox tap at 1280×800 (no placement), fractional tap (one tower), mid-wave refresh (fresh `MainMenuScene`), foreign keys (no placement), portrait 375×812 (rotate prompt), phone 844×390 battlefield.

Screenshots: `01-menu.png`, `02-battlefield-idle.png`, `03-ghost-valid.png`, `04-ghost-invalid.png`, `05-tower-level1.png`, `06-tower-selected-panel-unaffordable.png`, `11-panel-affordable-level1.png`, `12-tower-level2.png`, `20-double-tap-selected.png`, `21-paused-placement.png`, `22-rotate-prompt.png`, `23-phone-battlefield.png`, `24-phone-placement.png`, `25-upgrade-locked.png`, `31-w1-01..49.png`, `32-tower-level2.png`, `33-w2-01..16.png`, `34-brute-01..17.png`, `35-swarm-01..18.png`, `36-tower-level3-panel-max.png`, `40-pause-paused.png`, `40-pause-playing.png`, `41-pips-a-l1.png`, `41-pips-a-l2.png`, `41-pips-a-l3.png`, `41-pips-b-l2.png`, `42-region-app.png`, `42-region-mockup.png`, `50-banner-w2-a.png`, `50-banner-w2-b.png`, `50-banner-w2-c.png`, `51-recoil-00..59.png`, `52-blocked-a.png`, `52-blocked-b.png`, `52-blocked-c.png`, `52-blocked-d.png`, `53-recoil-idle-vs-frame.png`, `60-idle-2towers.png`, `62-wave1-cleared.png`, `63-chip-buy.png`, `64-chip-upgrade.png`, `65-bug-left.png`, `66-wave1-cleared-escape.png` (in `.screenshots/polish-ui/`). Two captures are mislabeled and were replaced: `30-battlefield-idle-2towers.png` was shot before the towers were placed (an empty field, a duplicate of 02) — replaced by 60 — and `61-bug-left-20s.png` was shot after wave 1 had already cleared — replaced by 65 and 66.

### Broken

None. The wave-3 split (7 defeated / 3 escaped, 25 lives) is the model's expectation against the brute's armor, not a stall — see Checked above.

### Off-brand

None, part by part against the chosen mockup 2 "Character" (`chosen-design.html`, its tower region in `42-region-mockup.png`): the enemies keep the MVP silhouettes with the chosen character — a round bug with eyes (31-w1-08), a streamlined dart (33-w2-05), a chunky armored beetle whose plate faces its travel (34-brute-10, 34-brute-17), a cluster of tiny bugs (35-swarm-_); the tower is a turret on a base with the per-level detail (41-pips-_, 32, 36); the projectile is the 16×16 dart with its short trail (31-w1-08); the terrain reads as tufts and pebbles off the path in the single `ground-shadow` tone, all 15 pixel-identical at the mockup's coordinates; the dock shows the 2× tower icon (02, 60); the ghost is the level-1 sprite at 50% alpha (03, 04, 24). Every surface keeps the V2 palette, the 2px ink borders and the pixel font; the HUD, dock, padlock card, range circle and panel are unchanged from the previously verified mockups.

### Nits

1. **HUD, pause (G19): the pressed state reverts on release.** The accent fill with the ink glyph shows only while the button is held; after pausing, the button returns to its resting style. The chosen mockup has no paused state and the spec asks only for "a distinct pressed state", so this is spec-compliant — recorded as an idea (a held "paused" style), not a defect.
2. **The hit flash (G53) is one frame** — as at the combat change, no still catches it; the 60-sample diff set, the spark and the defeat-explosion stills are the impact feedback's evidence. (Carried over from the combat change.)

### Looked right

- Main menu (01) and the idle battlefield (02, 60): the HUD (Lives / Currency / Wave n/8 + Ready / Start Wave / pause), the meander path with its entrance notch and exit base, the tufts and pebbles, the two placed towers, the dock card with its 2× icon.
- Wave play (31/33/34/35 series): the enemies walk and flip, the health bars deplete in proportion (G26, G52), the towers fire with recoil, the projectile homes and the spark lands, defeated enemies burst (31-w1-_), the brutes' armor blocks with its marker (52-_), and the chips announce every deduction and bounty.
- The upgrade flow (11, 12, 25, 32, 36, 64): the pips advance, the panel shows Now/Next with the configuration's values, and the Upgrade button in its affordable / locked / max states.
- The banners (50-*, 64, 66): the new-enemy and wave-cleared banners sit under the HUD in the ui-bg/ink surface and self-remove.
- The mobile viewports (22, 23, 24): the rotate prompt at 375×812, the phone battlefield and placement at 844×390 — no overflow.
- The break attempts: no broken or half-drawn state, no tower or currency corrupted by any probe; the mid-wave refresh lands on a fresh main menu (no persistence, per spec).
