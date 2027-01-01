# Intent: fix-end-menu — the end screen's Menu must not auto-start a new game

## Problem

When a run ends (game over or victory), tapping the summary screen's Menu button sends the player to the main menu — and then a new game starts by itself almost immediately. The player only meant to go to the menu. It happens because the two buttons sit on the same spot of the screen: the tap that presses Menu is still held down when the main menu appears, and when the player lifts their finger, the release lands on the main menu's Play button (whose hit area fully contains the Menu button's) and fires it, starting a fresh run.

## Proposed outcome

The end screen's Menu button works the way it is designed to (G65, G66): the player taps it, the run ends, the state resets to a fresh one, and the main menu appears — and that is where the game stays. A new run starts only when the player deliberately presses Play with a new, separate tap.

- Tapping Menu on the game over or victory screen lands on the main menu, and the game does not start: the active scene stays the main menu, and the game state stays at its initial menu state (wave 1, 100 lives, 100 currency).
- A deliberate, fresh tap on Play starts a new game exactly as today (G3, G14).
- Everything else is unchanged: both buttons keep their positions, appearances, and pressed states, and respond to both touch and mouse (Q1).
- The fix is deterministic: the release of the same tap that pressed Menu can never fire Play, whatever the frame timing.

## Constraints

- The technology in `docs/TECH_STACK.md`. No new dependencies.
- No visual or layout change: the end-screen panel (G65) and both buttons keep their spec'd, mockup'd positions and appearances — nothing moves.
- No change to the game-state rules: `reset()` still restores exactly the initial state (G12, G66), and the status transitions are untouched (G14).
- Every button stays touch- and mouse-responsive (Q1); no console errors on any screen, including across the end-screen → main-menu transition (Q2).
- Every unit test, old and new, runs in under 60 seconds on this computer, because CI runs on a much slower machine.

## Not in this change

- No repositioning or restyling of either button; no main-menu or end-screen redesign.
- No "Play again" button on the end screen — the Menu button stays the only exit (G66).
- No changes to waves, combat, upgrades, economy or enemy rules.
- No sound, no settings screen.

## Success criteria

1. `pnpm check` passes.
2. In a real browser, after either terminal end screen (game over or victory): a tap on the Menu button lands on the main menu and the game stays there — the active scene remains the main menu, the state stays initial (wave 1, 100 lives, 100 currency), and the battlefield does not reappear without a new tap.
3. A deliberate, fresh tap on Play afterwards starts a new game exactly as before (fresh state, wave 1, playing).
4. The regression is covered by a new e2e spec (see Decisions): it fails on the unfixed code and passes on the fixed code, and runs inside `pnpm check` via `pnpm test:e2e` (manual-only, not CI).
5. Someone has used it end to end in a real browser, the way a user would, with every action tried, each screen looked at, and no errors in the console. Passing tests are necessary, but it isn't enough.

## Decisions

- **Scope: this transition only.** Fix the Menu → Play re-fire; no audit of the other scene transitions beyond noting in the review that they were checked and are safe (Boot→Preload and Preload→Menu have no buttons; Play acts on finger release and no battlefield button sits under it). (Owner, 2027-01-01)
- **Proof: a new e2e spec.** `tests/e2e/end-screen.spec.ts` (known-slow, like the waves spec): play to game over with no towers, tap the Menu button, assert the scene stays the main menu and the state stays initial (wave 1, 100 lives, 100 currency), then tap Play and assert a fresh game starts. Runs in `pnpm test:e2e` (manual-only, not CI). (Owner, 2027-01-01)
