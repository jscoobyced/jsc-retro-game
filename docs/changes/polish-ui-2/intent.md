# Intent: polish-ui-2 — the second PixelLab art pass

## Problem

The `polish-ui` change made the battlefield fully sprite-based, but only 12 of the planned 40 PixelLab generations were spent: the owner split the quota — AI for the anchor assets (the tower's level-1 sprite, its fire/recoil frames, and the basic enemy's walk) and the free pixel workbench for everything else. The 15 workbench-drawn catalog files are in palette and consistent, but they are not the AI-polished look the anchor set establishes. A fresh PixelLab quota is now available, and the owner wants to put it toward upgrading the rest of the art.

## Proposed outcome

A second art pass over the existing asset catalog (A11), generated with the PixelLab MCP per `docs/ART_BIBLE.md`:

- The three remaining enemy walk loops — runner, brute, swarm (32×32, two frames each) — keeping their designed silhouettes (G78, G79), anchored so all four enemy types read as one insect family alongside the AI-generated basic bug.
- The tower's level-2 and level-3 sprites (48×48): the same turret silhouette, size and outline as the AI level 1, added detail only (G84).
- The defeat-explosion frames (32×32, G53), the projectile (16×16, G51) and the dock's tower icon (16×16, G38) regenerated against the same contracts.
- The terrain details — the grass tuft and pebble (16×16, V6, V11) — regenerated in the single `ground-shadow` tone. `effects/spark` (4×4) stays code-authored: it is the documented A12 fallback, below the generation tools' 16px target.
- Every frame inspected pixel by pixel against the 10-color palette before it enters the catalog; off-palette pixels are snapped or the frame regenerated (A12). The art bible's generation record is extended with this round's tools, costs and fallback decisions.
- The asset catalog (A11), the spec's art lines and `docs/STATUS.md` all describe the new files.
- Nothing about gameplay changes: same keys, same sizes, same animation definitions and speeds — only the pictures are upgraded.

## Constraints

- The technology in `docs/TECH_STACK.md`. No new dependencies.
- Art bible V10–V11 and the A11 catalog: same 21 keys, same sizes, same file paths — the build swaps frames under identical keys.
- Every generated frame stays in the 10-color palette with 2px `ink` outlines; off-palette output is corrected or regenerated, never shipped (A12).
- Walk loops stay two frames; leftward motion stays a flip, never a new frame set; no decorative animation (V8).
- Per-level tower variants are added detail on the same silhouette — no new shapes or colors (G84).
- Quota: spend as needed against the fresh PixelLab quota — no fixed cap; the actual generation count and cost land in the art bible's record (A12).
- Every unit test, old and new, runs in under 60 seconds on this computer.

## Not in this change

- New asset types beyond the existing catalog: no menu art, no end-screen art, no exit-base structure, no HUD decoration.
- No new tower types, enemies, effects or gameplay mechanics.
- No sound.
- No changes to animation frame counts, speeds or game rules.

## Success criteria

1. `pnpm check` passes.
2. The runner, brute and swarm walk loops are AI-generated per the art bible, keep their designed silhouettes, and the four enemy types read as one family in a real browser.
3. Tower levels 2 and 3 are AI-generated, same silhouette as level 1 with added detail only, and each level is visibly distinct when placed.
4. The explosion frames, projectile and tower icon are regenerated and in palette at their documented sizes.
5. The art bible's generation record lists this round's tools, generation counts and costs, and names any documented fallback.
6. Someone has used it end to end in a real browser, the way a user would, with every action tried, each screen looked at, and no errors in the console. Passing tests are necessary, but it isn't enough.

## Decisions

- **"More upgrades" = regenerate all 15 workbench-drawn catalog files** (runner/brute/swarm walks, tower levels 2–3, projectile, tower icon, tuft, pebble, the three explosion frames) with real PixelLab generations against the existing art-bible contracts. (Owner, 2026-12-31)
- **Catalog only:** no new asset types this round — the main menu, end screens and exit base stay code-drawn. (Owner, 2026-12-31)
- **Budget: spend as needed** against the fresh quota, no fixed cap; actual usage recorded in the art bible. (Owner, 2026-12-31)
- **Mockup subfolder: `docs/mockups/polish-battlefield-2/`** — continues the `polish-battlefield` pattern; `battlefield/` and `polish-battlefield/` each keep an earlier change's chosen design, which never moves. (Self-settled)
- **No new spec ids** — the visual contract (silhouettes, sizes, palette) is unchanged, so the production-method lines (Projectile, Muzzle flash, Defeat effect, Enemy silhouettes, V11) are edited in place to point at the second-pass chosen design. (Self-settled)
