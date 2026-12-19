A fresh screenshot confirms the overflow: "damage." renders below the card's bottom edge on the terrain, while the ghost-valid capture (same card, slightly different font metrics) shows the same description fitting on one line. The wrap is right at the 150px boundary, so the overflow is environment-dependent — but the geometry (two 11px lines from `y+48` inside a 64px-tall card) can never fit both, and the recorded evidence shows it manifest. All five passes are complete; the report follows.

## Review of branch `placement` (4fecfa6, b2c8c6f against main at 0e90b07)

Reviewed: the `placement` branch against `main`, merge-base `0e90b07` ("Placement - Design done"), 2 commits (4fecfa6 Build, b2c8c6f Test), 19 files (+1160/−29), no uncommitted or untracked files. Plan: `docs/changes/placement/plan.md`, used in full.

Not read: None.

Ran: `pnpm check:fast` — green: prettier, eslint, tsc --noEmit, gitleaks, unit tests 59 passed in 645 ms, coverage 98.26% stmts / 99.48% lines / 100% funcs (PlacementSystem.ts 100%). `node -e` on the installed `@playwright/test` package.json → `1.66.0`; on playwright-core 1.66.0 `browsers.json` → chromium revision `1259`; `ls /ms-playwright` → `chromium-1260`, `chromium_headless_shell-1260`, `ffmpeg-1013`. grep/read of the installed Phaser 4.3.0 dist — `input.keyboard` enabled by default (phaser.js:17126), `KeyCodes.ESC = 27` (:147185), object `pointerdown` handlers fire before the scene's `pointerdown` (:135791–135843). grep of the test inventories (describe/it of `game-state.test.ts`, `path.test.ts`, `placement.test.ts`) to map requirement ids to tests.

### Important

1. **Card description overflows the card.** The card is fixed 230×64 at (16,460), bottom edge 524 (`src/game/ui/TowerSelectionPanel.ts:23`), and the description starts at `y+48` = 508 with a 150px word wrap (`TowerSelectionPanel.ts:72–80`, whose comment says it wraps to two lines). When it wraps — which it does in this container's font, the string measuring just over 150px — the second line sits at ~521–534, below the card's bottom edge, on the terrain. Proof: in `.screenshots/placement-fresh-960.png` the word "damage." renders below the card; in `.screenshots/placement-ghost-valid-960.png` the same text fits on one line, so the overflow follows the font metrics, but the 64px height can never hold two 11px lines from `y+48`. The chosen mockup's card has no fixed height (`docs/mockups/placement/chosen-design.html:99–106`), so both lines fit there. This also contradicts `docs/changes/placement/ui-check.md:60` ("…all match the design system, the spec, and the chosen mockup"). (G38) Pass: Bugs.

2. **architecture.md claims the place/cancel flow lives in PlacementSystem.ts.** `docs/specs/architecture.md:42`: "PlacementSystem.ts # G40–G41: validity (…) and the place/cancel flow". The code owns validation only: the header says so (`src/game/systems/PlacementSystem.ts:1–6`) and the sole public API is `canPlace`; the flow runs in the scene's pointer handlers and `GameStateManager`. The plan itself flagged it — `plan.md:85`: the tree comment "reads loose… the system stays validation-only (`canPlace`), the scene runs the flow" — and `plan.md:53` says "anything else the build finds goes in the same change", but the branch left the stale line. A false claim in the docs. Pass: Matches the spec and plan.

### Unconfirmed

1. **The e2e run (G38–G41, T3).** `ui-check.md:28` records "3 passed, 38.3 s" through the browser bridge; `pnpm test:e2e` is not in my allowlist. Run it per the Harness note in `docs/STATUS.md` at Deploy and record it in `docs/changes/placement/review.md` (plan.md:73).
2. **The production build (T4).** `pnpm build` is not in my allowlist and has not been run for this branch. Run it at Deploy and record it in the change's `review.md` (plan.md:73, `docs/STATUS.md`).

### Questions for the owner

1. The card's height is open in the documents: the mockup's card grows to fit its text, the code fixes 64px, and the spec's area files state no size. Which way should the overflow fix go — grow the card (as the mockup does) or keep 64px and force the description to one line?

### Doc gaps

1. The tower card's geometry is fixed nowhere in the spec area files: `docs/specs/visual-design.md:38,44` describe the card's states only; 230×64 lives in the code (`TowerSelectionPanel.ts:23`) and the mockup. Whichever height the fix picks, record it in `visual-design.md`.

### Nits

1. **Diagonal-map limit has no code comment.** `crosses` returns false for non-axis-aligned segments (`src/game/utils/path.ts:121`), so a future map with diagonal path segments could let a footprint cross the band silently. The right-angle premise is documented only in `plan.md:27`; a `shortcut:` comment in the code would carry it (house pattern for known limits).
2. **Ghost follows the pointer over the dock and HUD bar.** `GameScene.ts` excludes the UI zones in `onPointerDown` only; `onPointerMove` moves the ghost to any world point while placing, so it can hover over the Cancel button or the bar. The spec doesn't forbid it.

### Checked

- **Bugs:** followed the pointer flow from tap through snap, `canPlace`, `placeTower`/cancel and selection; verified the Escape wiring against the installed Phaser 4.3.0 and the e2e card-tap step against Phaser's dispatch order (object handler before scene `pointerdown`, so the card tap does exercise the G35 dock exclusion); ghost lifecycle and `shutdown` cleanup. Found the card description overflow (Important 1).
- **Security:** no input surface beyond the game's own input, no secrets or personal data; gitleaks green under `check:fast`. Found nothing.
- **Matches the spec and plan:** all 19 files against intent, spec (G35–G43, G12/G13) and plan; every requirement id the docs claim as tested has a test (`placement.test.ts` G36/G40, `game-state.test.ts` G12/G13/G43, `path.test.ts` G7/G25/G30, `placement.spec.ts` G38–G41), and the visual/interactive ids follow T1's documented e2e + ui-check policy; version references (Playwright 1.66.0, expected chromium 1259, installed 1260) match the environment and the mismatch is correctly documented in `testing.md:28` and `STATUS.md`. Found the false architecture claim (Important 2).
- **Described by the spec:** every changed file appears in the `architecture.md` tree and the `testing.md` table, the `spec.md` index is complete, and no code behaves outside the spec beyond the undocumented ghost-over-UI hover (nit 2). Found nothing else.
- **Follows STANDARDS.md:** no Phaser import in the systems/manager layer, typed events, named constants, no disable comments or loosened settings; prettier, eslint (complexity ≤ 15) and tsc green under `check:fast`. Found nothing.

## Deploy verification

Stage 5. The two Important findings were fixed first, then the change was verified:

- **Important 1 (card description overflows the card):** the card now grows to fit its text, bottom-anchored like the mockup's dock — `TowerSelectionPanel.ts` measures the wrapped description at construction and sizes the card to 48px + description + 4px below it (230px wide, 16px from the left and bottom edges; the bottom edge stays at 524). The e2e card tap was re-checked to land inside the card for any description height, and its stale "card center" comment corrected. The card geometry is recorded in `visual-design.md` (the review's Doc gap).
- **Important 2 (architecture.md false claim):** the file tree no longer credits `PlacementSystem.ts` with the place/cancel flow — it owns the G40 validity only; the flow's G41 id moved to the `GameScene.ts` line, matching the code and the "How the parts fit" paragraph.
- Nits left as is (the owner's decision covered the two Important findings only): the diagonal-map `shortcut:` comment (`path.ts:121`) and the ghost-over-UI hover.

Verification:

- `pnpm check`: green (prettier, eslint, tsc --noEmit, gitleaks, 59 unit tests, 98.26% statements against the 80% floor).
- `pnpm build`: green (built in 372 ms; the chunk-size warning is the pre-existing Phaser bundle).
- `pnpm test:e2e` (browser bridged per `docs/STATUS.md`, Harness): 3 passed in 38.3 s — smoke (1.4 s), battlefield (37.4 s, the wave ran end to end), placement (1.8 s, run against the grown card).
- Owner's answer to the review's question: the overflow fix grows the card (as the mockup does), not a one-line clamp.
