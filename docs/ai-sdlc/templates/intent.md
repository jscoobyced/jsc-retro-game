<!--
TEMPLATE: docs/changes/<branch>/intent.md
Write it in plain business language: what and why, not how. A few lines of notes are enough for an agent to turn into this. The intent wins over the spec and the plan.
Delete these comments. Keep the five headings, in this order.
-->

# Intent: {{CHANGE_NAME}}

## Problem

<!-- Who hurts, and how, today. Two or three sentences. No solution yet. -->

## Proposed outcome

<!-- What exists once this is done, described from the user's side: the screens, the actions, what they see. Name the sections, records and fields. This is the longest part for a product change. -->

## Constraints

<!-- Rules the build must respect. One line each, concrete and testable. Typical lines: -->

- The technology in `docs/TECH_STACK.md`.
- <!-- Data rules: units, rounding, uniqueness, who may do what, what is kept, what is never deleted. -->
- <!-- Where numbers come from: "every figure comes from X, never worked out again from Y". -->
- <!-- Security and safety: what is untrusted, what must never be exposed, what needs confirmation. -->
- <!-- Sample data: "the sample data includes ..., so every screen looks full from the first visit". -->
- Every unit test, old and new, runs in under {{N}} seconds on this computer, because CI runs on a much slower machine.
- No new dependencies unless the plan makes the case for one.

## Not in this change

<!-- Things a reasonable person might expect but that are out. This protects the scope and later goes into the spec's "Not yet" list. -->

-

## Success criteria

<!-- Numbered, checkable by a person or a test. The first and last are always the same two. -->

1. `{{CHECK_COMMAND}}` passes.
2. <!-- One criterion per promise in the Proposed outcome. State the exact behavior: "a card dropped anywhere in a column stays there after a refresh". -->
3. <!-- Include the unhappy path: "a payment for more than the balance is refused, through the page or the API". -->
4. On a fresh copy with the sample data, the new screens are full of realistic content.
5. Someone has used it end to end in a real browser, the way a user would, with every action tried, each screen looked at, and no errors in the console. Passing tests is necessary, but it isn't enough.

## Open questions

<!-- Optional. Things deliberately left for a later intent. -->

## Decisions

<!-- Optional, headless runs only: when nobody could answer, the agent lists each call it made, one line each, at most five. -->

---

## Example: a constraint set that worked

> Intent: products. Constraints
>
> - Prices are in US dollars and cents, such as $49.50, and are stored as whole cents, never as decimals.
> - A product's name is required and unique, ignoring case.
> - Products are archived rather than deleted. Archived products are hidden unless you choose to see them, and archiving can be undone.
> - Each product records who added it and who last changed it, like every other record.
> - The sample data includes about a dozen products with realistic prices, with one or two archived, so the section looks full from the first visit.
>
> Success criteria 4: "Two products can't share a name, whatever the case, through the page or the API."
