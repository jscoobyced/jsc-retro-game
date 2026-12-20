# Intent: Tower Purchase

## Problem

The player can place towers but is never charged for them: the HUD shows "Currency 100" before and after any number of placements, because the Basic Tower's cost (50) is display data only. The core resource constraint of a tower defense game — choosing where to spend a limited budget — doesn't exist yet, so building a defense has no real cost and the economy has no first rule.

## Proposed outcome

Placing a tower becomes a real purchase. On the battlefield screen:

- **Tower selection panel** — the Basic Tower card keeps showing its icon, name, purchase cost, and short description. It gains an unaffordable state: while the player's currency is below the tower's cost, the card is shown as unavailable — not by color alone, e.g. dimmed with a lock or "can't afford" mark — and tapping it does nothing (no placement mode, no ghost).
- **Funds check on selection** — selecting the tower first checks the player's currency against the tower's cost. Insufficient: placement is rejected, placement mode never starts. Sufficient: placement mode starts exactly as it does today.
- **Placing the tower** — placement mode, the ghost preview, and placement validation are unchanged. A tap on a valid location completes the purchase: the tower is created there, the cost (50) is deducted from the player's currency exactly once, the HUD currency updates immediately, and placement mode ends. A tap on an invalid location creates nothing, deducts nothing, and keeps placement mode active.
- **Cancellation** — Escape, the Cancel button, or re-selecting the tower exits placement mode without creating a tower and without deducting currency.
- **HUD** — the currency readout updates when a purchase deducts; it keeps reading the single source of truth (Q5).

With the starting 100 currency and the cost of 50, the player can place exactly two Basic Towers; after the second, the card sits in its unaffordable state until a later change makes currency earnable.

## Constraints

- The technology in `docs/TECH_STACK.md`: Phaser 4, TypeScript, Vite. Extend the existing architecture: the single source of truth (the state manager) owns the currency; every currency change goes through a state-manager method and emits the existing typed `CURRENCY_CHANGED` event; UI reads state, never keeps a copy (G13, G17, Q5).
- Deduction is atomic with creation: the state manager deducts the cost and records the tower in one operation, so no path exists that creates a tower without deducting, or deducts without creating a tower.
- The cost is always read from the tower's data configuration (G36), never hardcoded in placement or UI code.
- Currency never goes below zero, and is never deducted for an invalid placement, a cancellation, or a rejected (insufficient-funds) selection.
- Funds are validated when the tower is selected, and re-validated inside the state manager at the moment of purchase, so the manager's guard is the single enforcement point.
- Placement validation (G40) is unchanged: terrain rules are not modified by this change.
- The unaffordable card state is never communicated by color alone (V3), and works with touch and mouse (Q1).
- All existing behavior is preserved: main menu, battlefield, path, enemy movement, spawning, Start Wave, pause, orientation, and the placement UX (ghost, grid snap, cancel, placed-tower selection and range circle).
- Every unit test, old and new, runs in under 15 seconds on this computer, because CI runs on a much slower machine.
- No new dependencies unless the plan makes the case for one.

## Not in this change

- Earning currency: no rewards, no kill bounties, no wave bonuses — currency only decreases in this change.
- Tower combat: attacking, targeting, projectiles, damage.
- Selling or refunding towers — money never comes back once spent.
- Tower upgrades, multiple tower types, multiple enemy types.
- Player damage from escaped enemies, game over.
- Persistence or save systems.

## Success criteria

1. `pnpm check` passes.
2. With 100 currency, tapping the Basic Tower card enters placement mode; tapping a valid location creates the tower there, deducts 50 exactly once, and the HUD immediately reads "Currency 50".
3. After the second purchase the HUD reads "Currency 0" and the card shows its unaffordable state: tapping it does not enter placement mode and no ghost appears.
4. Cancelling — Escape, the Cancel button, or re-selecting the card — never deducts currency; tapping an invalid location during placement creates no tower, deducts nothing, and keeps placement mode active.
5. No sequence of actions creates a tower without deducting its cost, or deducts without creating a tower; currency never goes below 0.
6. All placement behavior (ghost, validation, grid snap, tower selection, range circle) and everything else — waves, enemies, Start Wave, pause, orientation — behave exactly as before.
7. Someone has used it end to end in a real browser, the way a user would, with every action tried, each screen looked at, and no errors in the console. Passing tests is necessary, but it isn't enough.

## Open questions

- The exact unaffordable visual for the card (dim level, symbol, any text) — for the design stage.
