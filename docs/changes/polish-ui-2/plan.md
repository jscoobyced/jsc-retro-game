# Plan: polish-ui-2

This plan turns `intent.md` and the spec already updated on this branch into build work. IDs such as G4 are the spec's requirements. The intent wins over the spec, and the spec wins over this plan.

**Baseline:** `ee07cd2` (the branch's `git merge-base`).

**New dependencies:** none. The build changes no source code — it swaps 15 PNG files in place under the existing catalog keys and extends the docs. The catalog (`src/game/data/assets.ts`), the animations (keys, frames, speeds), the entities and the scenes are all untouched.

**Things the build adds that the spec doesn't say yet** (and puts in the art bible's record when it does them):

- **The level-3 detail.** The second-pass mockup draws the level-2 antenna (2px `ink` mast, 6×4 `accent` tip) but not a level-3. The round-1 workbench files and the art bible's record give the family rule: **level-2** = the level-1 turret plus that single antenna; **level-3** = the same turret plus two such antennas. Both are added detail on the level-1 silhouette only (G84), and each level stays visibly distinct when placed.
- **Walk-loop subsetting.** The animation tools' minimum is an even 4-frame cycle; the two-frame loop takes frames 0 and 2 (the two opposite step poses), the `polish-ui` precedent (G82's floor is ≥2). Both frames are verified for identical size and anchor position before the swap.
- **Tool choice.** The object/state and animation tools, not the character tools — the character tools draw humanoids from text, and the three bugs must keep their insect silhouettes (G78, G79). Every generation is anchored to the AI basic bug (the unregenerated anchor frame) so the four enemy types read as one family.
- **Palette tolerance.** Off-palette pixels in AI output (typically anti-aliased edges) are snapped to the nearest palette color before export and the snap is recorded in the art bible; a frame with widespread drift is regenerated. Precedent: `basic-attack-1`'s 11 snapped muzzle-flash pixels (A12).
- `effects/spark` (4×4) is **not** regenerated — the documented A12 fallback, below the generation tools' 16px target.

## Files that change

### Existing files

| File                                                                                                    | Change                                                                                                                                                                                                                     |
| ------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `public/assets/sprites/enemies/runner-walk-0/1.png`, `brute-walk-0/1.png`, `swarm-walk-0/1.png` (32×32) | Swapped in place: AI-generated walk loops per the second-pass chosen design, same paths, same sizes, same keys (G78, G82)                                                                                                  |
| `public/assets/sprites/tower/basic-level-2.png`, `basic-level-3.png` (48×48)                            | Swapped in place: AI-generated, the level-1 turret silhouette with added detail only (G84)                                                                                                                                 |
| `public/assets/sprites/projectile.png` (16×16), `public/assets/ui/tower-icon.png` (16×16)               | Swapped in place: AI-generated per the second-pass chosen design (G51, G38)                                                                                                                                                |
| `public/assets/effects/explosion-0/1/2.png` (32×32)                                                     | Swapped in place: AI-generated defeat burst, the minimal version of the chosen design's contract (G53)                                                                                                                     |
| `public/assets/terrain/tuft.png`, `pebble.png` (16×16)                                                  | Swapped in place: AI-generated, single `ground-shadow` tone, per the second-pass chosen design (V6, V11)                                                                                                                   |
| `docs/ART_BIBLE.md`                                                                                     | The generation record extended with a round-2 section: tools used per asset, generation counts, actual cost against the fresh quota, every fallback or snap decision, and the palette enforcement for this round (A12, V9) |

### New files

None.

### Docs

| File                              | Change                                                                                                                                                                                                                              |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `docs/spec.md`, `docs/specs/*.md` | Already updated on this branch (the production-method lines point at the second-pass chosen design, the Chosen design section records the owner's pick). The build adds anything else it finds — expected: nothing, no new spec ids |
| `docs/STATUS.md`                  | What was added                                                                                                                                                                                                                      |

### Tests that state something this change alters

- `tests/unit/assets.test.ts` — the A11 consistency test reads all 21 PNG files on disk and asserts their real dimensions (IHDR) match the catalog's declarations. The swap changes the files it reads; its assertions are **unchanged** (same keys, same sizes, same paths) and it must pass against the new files. It is the build gate for every swap: a missing, non-PNG or mis-sized file fails the fast check. Note it checks dimensions, **not** palette — the palette gate is the per-pixel inspection before each swap (A12).
- The six e2e specs (smoke, battlefield, placement, combat, waves, upgrades) — assert on the DOM data seams and canvas visibility, never on pixel content; regression-only.

## Order of work

No code changes, so the fast check is a pure regression plus the catalog test now reading the swapped files. Every phase ends with `pnpm check:fast` passing.

1. **Phase 1: Set up and regenerate the three enemy walk loops.** First `get_balance` — record the fresh quota before any generation, and again at the end for the actual spend. Read the full reference of each tool to be used (`search_help`): the object/state tools, the animation tools, `style_image`, `export_asset`, `pixelart_workbench`. Then generate the three loops (32×32): runner = a forward-pointing dart, brute = a wide block with its front armor plate (G79), swarm = a tight cluster of tiny bugs (G78), each anchored to the unregenerated AI basic bug (its frames stay on disk as the reference image). Take frames 0 and 2 of each 4-frame cycle. Inspect every frame pixel by pixel against the art bible (10-color palette, 2px `ink` outline, one top-left `ui-text` highlight step, one bottom-right `ink` shadow step, no extra surface texture — V6); snap or regenerate until clean. Export into the exact catalog paths. A generation is claimed done only when its operation actually completed (A12).
   Proves: the six enemy frames exist at 32×32 at their catalog paths, in palette — the catalog test's IHDR assertion passes against them, and nothing else changed. `pnpm check:fast` passes.
2. **Phase 2: The tower's level-2 and level-3 sprites (48×48).** Generate from the level-1 anchor (the unregenerated `basic-level-1.png`): level-2 the turret plus the single mockup antenna (2px `ink` mast, 6×4 `accent` tip); level-3 the turret plus two such antennas — same silhouette, size and outline as level 1, added detail only (G84). Inspect and snap as in Phase 1; verify each level is visibly distinct from the others when placed side by side. Swap in place.
   Proves: both level sprites pass the catalog test and match the level-1 silhouette. `pnpm check:fast` passes.
3. **Phase 3: The projectile, the tower icon and the defeat burst.** The 16×16 projectile (a plain `ui-text` dot with the two-step `ink` trail, the mockup's minimal version, G51), the 16×16 tower icon (the level-1 turret's look at icon size, G38), and the three 32×32 defeat-burst frames (`enemy`, `ui-text`, `accent` tones, the minimal version of the contract, G53). Inspect, snap, swap in place.
   Proves: the five combat-effect frames pass the catalog test at their documented sizes. `pnpm check:fast` passes.
4. **Phase 4: The terrain sprites.** The 16×16 tuft (a three-blade grass tuft) and pebble (an 8×5 stone), each in the single `ground-shadow` tone `#3f6649`, sparse per the mockup (V6, V11). Inspect, snap, swap in place.
   Proves: all 15 files are now swapped and every catalog file is AI-generated except the six anchors and the code-authored spark. `pnpm check:fast` passes.
5. **Phase 5: The record.** Extend `docs/ART_BIBLE.md` with the round-2 generation record — tools per asset, generation counts, the actual spend against the fresh quota, every snap or fallback decision, and the palette enforcement for this round — and `docs/STATUS.md`. End with the full `pnpm check`.
   Proves: the art record is on paper (success criterion 5) and the whole check is green against the swapped catalog.

## Risks

- **Silhouette drift against the anchor family.** The tools may redraw the runner/brute/swarm silhouettes or drift the shading from the AI basic bug, breaking "four types read as one insect family" (G78) — the riskiest step, because the anchor is fixed and unregenerated. Mitigation: anchor every generation to the basic bug's frames via the reference-image path and `style_image`; regenerate on drift. The family read is confirmed in the Test-stage manual run, where the four types walk together (success criterion 2).
- **Off-palette output (anti-aliased edges).** Mitigation: the per-pixel inspection before each swap, snapping to the nearest palette color and recording it, or regenerating (A12, the `basic-attack-1` precedent). The fast check catches size problems but not palette ones — the inspection is the only palette gate. Dealt with in Phases 1–4.
- **Frame-count and alignment mismatch.** Two-frame loops from a 4-frame cycle; frames can drift in size or anchor position, which reads as a walk "bob". Mitigation: the frames 0/2 subset rule, both frames verified for identical size and anchor before the swap, and the IHDR assertion in `assets.test.ts` as the backstop. Dealt with in Phase 1.
- **Tower level detail drift.** The generator may redraw the turret differently rather than adding detail to it, violating G84's "same silhouette". Mitigation: generate from the level-1 anchor frame, compare silhouettes side by side before the swap, regenerate on drift. Dealt with in Phase 2.
- **Quota and failure.** Spend-as-needed with no cap (the owner's decision); `get_balance` brackets the run and the actuals land in the art bible's record. A failed generation routes to the free `pixelart_workbench` (exact pixel control) or the documented code-authored fallback with the decision recorded — never a silent placeholder, never a claimed generation that did not complete (A12). Dealt with in every art phase.
- **Decided against:** regenerating `effects/spark` (the documented A12 fallback below the tools' 16px target); regenerating the six anchor files (`basic-walk-0/1`, `basic-level-1`, `basic-attack-0/1`) — they are the reference the new art must match; any new asset types (menu, end screens, exit base stay code-drawn); any change to animation frame counts, speeds or game rules — the catalog and the code are untouched.

## Proof

| Test                                                                       | Level                                | What it proves                                                                                                                                                                                                                                                                                                                                                    | Spec ids                                       |
| -------------------------------------------------------------------------- | ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| `tests/unit/assets.test.ts` (existing, re-run unchanged)                   | unit                                 | The catalog stays consistent against the swapped files: unique keys, every animation frame key resolves, declared frame sizes match V4 and the plan-fixed sizes, and each file's real PNG dimensions (IHDR) match the declaration — a missing, non-PNG or mis-sized file fails here                                                                               | A11, T1, V4                                    |
| The full unit suite (the other ~150 tests)                                 | unit                                 | No regression — no source code changes, so every pure-systems test passes as before                                                                                                                                                                                                                                                                               | regression                                     |
| The six e2e specs (smoke, battlefield, placement, combat, waves, upgrades) | end-to-end, manual (`pnpm test:e2e`) | The game boots (font and catalog load in `PreloadScene`) and plays end to end with the swapped art — the seams, not the pixels, are asserted                                                                                                                                                                                                                      | G2, G3, regression                             |
| Manual dev run (`pnpm dev`)                                                | visual                               | At actual gameplay size: the four enemy types walk as one family (runner dart, brute wide block with plate, swarm cluster) with the flip on leftward motion; the walk loops stop on defeat; levels 1–3 are each visibly distinct when placed; the projectile, burst and dock icon read at their sizes; the terrain stays sparse off the path; zero console errors | G6, G38, G51, G53, G78, G79, G84, V6, V10, V11 |

Speed budget: `assets.test.ts` reads 21 PNG headers — milliseconds. No new test code, so the unit suite stays at its current runtime, well inside the 60-second budget.
