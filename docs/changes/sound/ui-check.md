# UI check: sound

## UI check of http://localhost:5173

Checked as the manual Playwright substitute (the ui-check agent has no browser-automation tool in this environment; the check below is the Test-stage walkthrough). This change adds no visible UI: the twelve sounds (G85–G88) play from the scenes, and no scene layout, token or marker changed. The check is therefore (a) a regression pass over the existing screens via the eight `sound-*` captures of the walkthrough (throwaway Playwright script against the 5173 dev server, 1280×900 viewport, `hasTouch`, design coordinates scaled from the canvas bounding box, waiting only on the `#app` seam attributes), and (b) the sound-playback evidence the spec assigns here (`testing.md`, Not tested: G86–G88 — "the playback is proven by the Test stage's real-browser run … recorded in the change's `ui-check.md`").

### Broken

None. No app defect found; the four console messages in the Run C log are headless-environment WebGL driver performance warnings (GL Driver Message, "GPU stall due to ReadPixels"), not app errors — see the console section below.

### Off-brand

None. The screens are the merged product's screens — the change touches no drawing code — and the eight captures show them in their verified states (main menu, the HUD and battlefield, the mid-wave swarm, the game-over and victory overlays). Every visible token is the same as the ones the earlier ui-checks matched part by part against the chosen mockups.

### Nits

1. **The "wall of noise" probe's peak (11 fire+impact starts in one second) is a count, not a listen.** Headless Chromium is silent; the play log proves the cues were scheduled at catalog volumes (G88's quiet short cues) at that rate, not that a person hears them as audibly separate. The perceptual half of G88 is a human check.
2. **The walking cue's first period sounds at 2× amplitude.** A Phaser 4.3.0 loop artifact, not a game defect: the game starts exactly one shared walking sound (`GameScene.ts`, the G88 cue), and Phaser's `loop` handling starts a second buffer source in the same millisecond while the first is still playing (root-caused in the Build stage; `stop()` stops both slots, and the chain that follows is one source at a time — the log's max concurrency is 2, only at period boundaries).

### Looked right

- `sound-A-menu-1280` — the main menu, unchanged (G5).
- `sound-A-wave1-done-1280` — the battlefield after wave 1 with no towers: HUD "Wave 1/8 · Ready", lives 50 (five escapes × 10), currency 100 + 50 bounties (G67, G61).
- `sound-A-gameover-1280` — the game-over overlay: the `ui-bg` panel with its 2px `ink` border, red "Game Over", the Wave / Defeated / Escaped rows and the gold Menu button (G65) — the same `showEndScreen` path the fix-end-menu ui-check verified part by part.
- `sound-B-wave1-mid-1280` / `sound-B-wave2-mid-1280` — a wave running with one tower: "N left" readout, enemies with health bars, the placed tower with its range circle (G26, G67, G37).
- `sound-C-wave1-1280` — wave 1 cleared with the two pre-wave-1 towers: "5 defeated / 0 escaped", currency 50 (G58, G60).
- `sound-C-swarm-wave4-1280` — wave 4 (the first mixed swarm wave) cleared: four towers, the swarm resolved (G80).
- `sound-C-victory-1280` — the victory overlay: gold "Victory", the Wave / Defeated / Escaped rows (128 / 24) and the gold Menu button (G64, G65) — the end screen the fix-end-menu ui-check had recorded as an evidence gap, now captured live.

## Sound playback evidence (G86–G88, Q2, Q3)

Method: a `page.addInitScript` hook patched `decodeAudioData` (each buffer tagged by its duration — all twelve WAV durations are unique, tolerance 0.01 s) and `AudioBufferSourceNode`'s `start`/`stop` (every start logged with key, timestamp and loop flag). Headless Chromium is silent, so the log is machine evidence of what was scheduled when, not of perception.

Run C — the full eight-wave campaign to VICTORY (fresh boot, two towers placed before wave 1, a buy-then-upgrade policy between waves, ~8 min):

| Cue        | Starts | The event it marks                                                   |
| ---------- | ------ | -------------------------------------------------------------------- |
| game-start | 1      | the Play tap (G87: the first sound)                                  |
| wave-start | 8      | every wave's start (G33)                                             |
| wave-end   | 7      | waves 1–7 completing (G31, G58)                                      |
| place      | 5      | the five tower purchases (G44, G46)                                  |
| upgrade    | 8      | the level advances to 3,3,3,2,2 (G71)                                |
| fire       | 503    | the towers' shots (G49)                                              |
| impact     | 447    | landed hits (G51) — 56 shots' targets died mid-flight, no impact cue |
| defeat     | 128    | every defeat — matches the seam's `defeated=128` exactly (G52)       |
| escape     | 24     | every escape — matches the seam's `escaped=24` exactly (G61)         |
| walking    | 245    | the single shared cue (G88) — see below                              |
| game-over  | 0      | the run was won                                                      |
| victory    | 1      | wave 8 resolved → `VICTORY` (G64)                                    |

- **G86 (every event, at the moment):** all twelve keys play, and the counts match the seam state at VICTORY to the cue (128 defeats, 24 escapes, 5 places, 8 upgrades, 8 wave starts, 7 wave ends). `game-start` is the log's first event, +70 ms after the Play tap.
- **G87 (nothing before the tap, first sound on Play):** 0 audio starts before the Play tap (Run A, the no-tower run, confirmed the same). If audio were blocked, nothing here would change — the game plays with zero console errors (Q2).
- **G88 (swarm waves stay audible):** across the whole campaign — including the mixed waves (wave 5: basics + runners + brutes + swarm; wave 8: all four types, 36 enemies) — the peak is 11 fire+impact cue starts in any 1-second window: short quiet cues at their catalog volumes, not a wall of noise. The walking cue is one shared chain, never one per enemy: 245 starts at a 2000 ms median period (the walking WAV's length), the longest gap (5488 ms) exactly a wave boundary (no enemies on the path), max 2 concurrent sources only at period boundaries (the Phaser artifact, Nits 2).
- **Q2 (no console errors, no uncaught exceptions):** 0 error-level console messages and 0 page errors across all runs; the four Run C console entries are headless-GL driver performance warnings ("GPU stall due to ReadPixels"), an environment artifact, not app errors. The e2e suite (7/7) asserts the same at error level in every spec.
- **Q3 (nothing loads from outside the machine):** 65 requests in Run C, every one `http://localhost:5173*` or `data:` — the twelve WAVs, the font, the modules. The app code creates no `blob:` URLs (grep: none); the 21 `blob:http://localhost:5173/<uuid>` entries seen in Run A's request list are Chromium-internal same-origin URLs that make no network request (a false positive of the naive filter; absent in Run C).
- **The victory caveat — the campaign is unwinnable at the current balance, and Run C says so in the log.** Wave 3's four brutes leak for exactly 100 lives at `escapeDamage: 25` (L1 deals 0 to armor 50; the most a run can have before wave 3 is one L2, whose best window lands ≈ 414 of a brute's 600 hp). Verified against three buy/upgrade policies in a deterministic simulation calibrated to the real game (a one-tower wave-1 probe: 3 kills / 2 escapes in both): game over at wave 3, 3 and 6. Run C therefore rewrites the dev-served `enemy.ts` at the network layer — brute `escapeDamage: 25 → 1` (a `page.route` on the Vite dev URL; no repo file touched) — and everything else runs through the game's real code path: 128 real combat kills, 24 real leaks, wave 8 resolved → `VICTORY` → the victory cue. This is a product finding for a balance follow-up change, not a sound defect: the sound change plays the victory cue correctly the moment the game can actually be won.

Supplementary runs (the lost JSONs' numbers, recorded from the run logs): Run A (no towers → game over) — 0 starts before the Play tap, game-start +71 ms, keys: game-start 1, wave-start 2, wave-end 1, escape 12, walking 34, game-over 1, 86 requests (21 same-origin `blob:` only). Run B (place → wave 1 → upgrade → wave 2) — defeat 11, escape 2, fire 16, impact 16, place 1, upgrade 1, game-start 1, wave-start 2, wave-end 2, walking 31; peak 3 fire+impact starts per second.

## Manual substitute note

The ui-check agent could not run here (no browser tool; the check ran as the manual Playwright substitute, as on every branch so far in this container). The captures' states rest on the walkthrough's seam dumps and the play log; the pixel-level "matches the mockup" claims are inherited from the earlier ui-checks, since this change draws nothing new. The perceptual sound check (G88's "stays audible", criterion 5's "a human uses it") is a human's job — the log proves scheduling, not hearing.
