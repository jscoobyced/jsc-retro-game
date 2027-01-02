Skipped by allowlist (and noted as Unconfirmed): `pnpm test:e2e`, `pnpm build`, and anything that needs a browser — no perceptual audio claims made; the WAVs were header-scanned, not "read".

## Review of `sound` (working tree vs `main`, base `27943a6`)

Reviewed: the `sound` branch as it stands in the working tree against `main` (merge-base `27943a6`, per `docs/changes/sound/plan.md`), 5 commits (`fdc8c4f` → `a1925cf`), 26 files, +375/−27, no untracked or uncommitted files. Plan: `docs/changes/sound/plan.md` (intent.md and ui-check.md read alongside).

Not read: None. All 26 changed files read in full; the 12 WAVs are binary — verified by the unit test's header check and a `node -e` scan of all 12 headers, not as text.

Ran:

- `pnpm test` — 13 files, 158 tests passed, including the new audio suite in `tests/unit/assets.test.ts`.
- `pnpm check:fast` — green end to end: gitleaks (85 commits, no leaks), prettier, eslint, `tsc --noEmit`, vitest 158 passed; coverage 97.9% stmts / 92.26% branch / 100% funcs / 99.72% lines, over the 80% floor.
- `node -e` WAV header scan — all 12 files RIFF/WAVE, mono, 44100 Hz, 16-bit PCM; durations: fire 0.28 s, impact 0.2 s, defeat 1.3 s, place 0.1 s, upgrade 0.92 s, walking 2.0 s, wave-start 1.99 s, wave-end 1.56 s, escape 1.62 s, game-start 2.1 s, victory 2.17 s, game-over 3.59 s.

### Important

None.

### Unconfirmed

1. **e2e suite.** The 7 specs' zero-console/page-error assertions (Q2, Q3) and the plan's claim "the e2e 7/7 via the browser bridge" are the builder's; the reviewer allowlist has no `pnpm test:e2e` or full `pnpm check`. Run `pnpm test:e2e` at Deploy to confirm. (G86, G87, Q2, Q3)
2. **Production build.** `pnpm build` is not on the allowlist; T4's build claim rests on the builder's Test-stage run. Run `pnpm build` at Deploy. (T4)
3. **Run C playback counts.** 128 defeats / 24 escapes / 503 fire / 245 walking etc. come from the builder's manual Playwright run. I cross-checked them internally (128 + 24 = 152, exactly the campaign's enemy total; 503 − 447 = 56, the "targets died mid-flight" note; walking's 2000 ms period matches the 2.0 s WAV) and against the seams the code writes, but I did not run the game. Re-run the walkthrough with the play-log hook to confirm. (G86, G88)
4. **Perceptual G88.** "Stays audible, not a wall of noise" is proven by counts at catalog volumes, not by a listen; the 1.3 s defeat cue's "short" is likewise a human judgment. A person must use it. (G88)
5. **Blocked-audio behavior.** G87's "if the browser blocks or delays audio, the game still boots and plays with zero console errors" depends on real-browser autoplay behavior. The code path is verified by reading (no play call before the Play tap; the only pre-tap play is inside it), but a browser with audio blocked was not run. (G87, Q2)
6. **Oscilla provenance.** A13's "generated with the oscilla MCP" is a process claim not verifiable from the repository; the committed format (mono 44.1 kHz 16-bit PCM) is verified by the unit test and the header scan. (A13)

### Questions for the owner

1. Wave 8's completion flips straight to `VICTORY` without emitting `WAVE_COMPLETED` (`src/game/managers/GameStateManager.ts:335-338`, pre-existing), so the final wave plays the victory stinger but never the wave-end cue (Run C: 7, not 8) and never the "Wave 8 cleared" banner. G86 lists "a wave completing (G31, G58)" as a wave-end event, and the spec is silent on the final wave's overlap. Confirm the 7-cue behavior is intended.

### Doc gaps

1. **`assets.test.ts` file-tree line not updated.** `docs/specs/architecture.md:71` still describes the test as image-catalog consistency only ("unique keys, every animation's frame keys in the catalog, frame sizes match V4"); the audio-catalog suite this change adds (G85, A11, A13) is not mentioned, while the matching line in `docs/specs/testing.md` was updated. The plan's "Found" note fixed the two stale lines it spotted and missed this one.
2. **Balance follow-up not in Ideas for later.** The product finding — the campaign is mathematically unwinnable at the current placeholder balance (wave 3's four brutes × `escapeDamage 25` = exactly the 100 starting lives; L1 deals 0 to armor 50; the pre-wave-3 funds 100 + 50 + 64 = 214 cannot buy two towers plus two L2 upgrades at 220 — verified against `src/game/data/enemy.ts`, `tower.ts`, `waves.ts`, `balance.ts`) — is recorded in STATUS.md's Where-we-are paragraph with "a balance follow-up change is recommended", but `## Ideas for later` (STATUS.md:67) carries it not, while other stage findings (the polish-ui pause-button idea) do.

### Nits

1. **Plan's file table omits `tests/types/node-fs.d.ts`.** The change extends the Buffer stub (`'ascii'`, `readUInt16LE`, `readUInt32LE`) for the WAV header check, but `docs/changes/sound/plan.md`'s Files that change lists only the other five existing files.
2. **Plan's e2e proof line overstates slightly.** The Proof table says the seven e2e specs prove "full runs … play their sounds with no error", but the specs assert only zero console/page errors and completed transitions — Playwright cannot hear (the plan's own "What the plan cannot prove" section says so, and playback is proven by the Test-stage run in ui-check.md).
3. **G88's "stays audible" is a count, not a listen.** Carried from ui-check.md: the 11 fire+impact starts/second at catalog volumes proves scheduling, not perception.
4. **Walking cue's first period at 2× amplitude.** Phaser 4.3.0 starts a second buffer source in the same millisecond while the first still plays; disclosed and root-caused in ui-check.md, `stop()` clears both slots, and the chain after is one source at a time — a framework artifact, not a game defect (`src/game/scenes/GameScene.ts:477-481`).

### Checked

- **Bugs:** traced all twelve play sites to their events (fire `GameScene.ts:189`, impact `:194` including blocked hits, defeat `:217`, escape `:138`, place `:333`, upgrade `:353`, wave-start on `WAVE_STARTED` `:429`, wave-end `:420`, game-start on the Play `pointerup` after the G66 gate `MainMenuScene.ts:54-57`, victory/game-over once via the `endScreen` guard `:464-468`), and the shared walking cue's full lifecycle — start when `activeEnemies` goes 0 → ≥1, stop at 0, stop on PAUSED and terminal via `onStatusChanged`, re-sync on PLAYING, stop in `shutdown()` (`:229-239`); the `WAVE_STARTED` subscription has its `off` in `shutdown()` (`:238`). No path plays a cue twice, leaks a loop across a restart, or reaches a play before the first tap. Nothing found.
- **Security:** no new input surface, no network, no secrets; all twelve WAVs are committed local files, and the gitleaks scan in `pnpm check:fast` was clean. Nothing found.
- **Matches the spec and plan:** G85–G88, A11, A13, T1 checked against the code line by line (catalog, preload loop, every play site, no mute anywhere, no play before the Play tap); every Proof-table test exists and asserts what the plan says (unique keys, one file per entry, files exist, real WAV header mono/44.1 kHz/16-bit, volumes in (0, 1]); the two doc lines the plan's "Found" note claims to have updated are in fact updated; spec.md's summary, terms, index, "Not yet" (Sound removed; "audio is always on, no mute — G87"), the game.md Sound section, testing.md's T1 and the honest "Not tested: G86–G88" entry, and STATUS.md's paragraph all match the code and the runs. G85/A11/A13 have tests that would catch being false; G86–G88 are explicitly "Not tested" with the playback proven by the recorded Test-stage run — the same treatment as G82–G84. Found: the two nits above, nothing else.
- **Described by the spec:** every changed file is in the spec or the plan, and the spec describes all the behavior (G85–G88, A13, T1, file tree). The one stale line is the test-file tree description — reported under Doc gaps. No code the spec doesn't describe.
- **Follows STANDARDS.md:** the new code follows the scene's existing patterns — typed events, catalog keys only, volumes read from the catalog never hardcoded, subscriptions and sounds cleaned up on shutdown; the Buffer stub stays "stub what you need" and `tsconfig`'s `types: ["vite/client"]` keeps it from colliding with `@types/node`; format, lint and types are green in `pnpm check:fast`. Nothing found.

## Deploy verification

- **Unconfirmed 1 (e2e suite):** verified at Deploy — the full `pnpm check` ran the whole e2e suite via the browser bridge: 7/7 in 1.1 min (smoke, battlefield, placement, combat, waves, upgrades, end-screen), each spec's zero console/page-error assertion passing. Bridge checked against the Harness note before the run: `/ms-playwright` holds `chromium-1259`/`chromium-1260` with their headless shells and `ffmpeg-1013`; the installed Playwright 1.66.0 expects revision 1259 — present, the note accurate.
- **Unconfirmed 2 (production build):** verified at Deploy — `pnpm build` green in 429 ms (vite 8.4.4, 31 modules; one chunk-size warning, informational).
- **Question 1 (wave 8's wave-end cue):** the owner confirmed the 7-cue behavior is intended — wave 8's completion is the victory, so no code change, and the spec stays silent on the overlap as it is.
- **Doc gap 1 (`architecture.md:71` file-tree line):** fixed at Deploy — the line now describes both catalogs (the asset catalog's consistency and the audio-catalog suite: unique keys, one file per entry under `public/assets/audio/`, each file's real WAV header mono/44.1 kHz/16-bit PCM, volumes in (0, 1]), re-read against the final test.
- **Doc gap 2 (balance follow-up):** fixed at Deploy — added to STATUS.md's Ideas for later.
- **Unconfirmed 3–6 and nits 1–4:** stand as recorded, per the prior Deploys' treatment of Test-stage evidence — the Run C counts match the seams exactly at VICTORY (128 + 24 = 152, the campaign's enemy total); the perceptual listen, the blocked-audio browser and the oscilla provenance need a person or a real-browser path the harness does not have.
