---
name: plan-intent
description: Stage 1 (Plan). Turns a rough idea or notes into an agreed docs/changes/<branch>/intent.md by interviewing the owner. Use at the start of any change, before any design or code.
---

# Plan: write the intent

**Use when:** starting a change. **Don't use when:** an agreed intent already exists (go to design-spec).

## Inputs

The owner's notes or a draft intent, `docs/spec.md` (if it exists), `docs/TECH_STACK.md`.

## Steps

1. Create `docs/changes/<branch>/intent.md` from [docs/ai-sdlc/templates/intent.md](docs/ai-sdlc/templates/intent.md). Keep the five headings: Problem, Proposed outcome, Constraints, Not in this change, Success criteria.
2. Read it with `docs/spec.md` (a new project has none: the intent must then say what the product is, who uses it and what kind of project it is, and the next step is `bootstrap`). Ask the owner about anything unclear or missing: scope, users, constraints, what success looks like. **At most three questions at a time**, multiple choice where possible, with your recommendation.
3. Update the intent with the answers. Don't invent answers. If nobody can answer (headless run), decide as a careful developer would and list each decision under "Decisions" at the end, one line each, at most five.
4. Check every constraint is concrete and testable, every promise in Proposed outcome has a success criterion, and the unhappy paths are covered. The last criterion is always "someone used it end to end in a real browser".

## Output

`intent.md`. Tell the owner to read the diff, then commit `Plan: intent.md agreed`.

## Guardrails

- The intent says what and why, never how.
- Don't touch code, the spec or the plan at this stage.
- Leave the commits to the owner.

Default prompt: [docs/ai-sdlc/prompts/1-plan.md](docs/ai-sdlc/prompts/1-plan.md).
