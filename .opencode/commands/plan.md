---
description: Stage 1 (Plan) — turn a rough idea or notes into an agreed intent.md
---

# Stage 1: Plan

Turn a rough idea into an agreed `intent.md`.

On a new, empty repo there is no `docs/spec.md` or `docs/TECH_STACK.md` yet: say what the product is, who uses it and what kind of project it is, and run the bootstrap stage after the intent is agreed.

## A. You have notes or a draft intent

Create docs/changes/<branch>/intent.md from my notes below, with five sections: Problem, Proposed outcome, Constraints, Not in this change and Success criteria. Follow docs/ai-sdlc/templates/intent.md. Then read it with docs/spec.md and ask me about anything unclear, at most three questions. Update the intent with my answers.

My notes: $ARGUMENTS

## B. You have an intent file already

Read docs/changes/<branch>/intent.md and interview me about anything unclear or missing: scope, users, constraints and what success looks like. Ask at most three questions at a time, as multiple choice where you can. Then update the intent with my answers.

## Things to think about when writing the notes (optional)

These questions come from one example, an AI assistant feature. Use the ones that fit your change and skip the rest.

- What can it look up, and what can it change? What does it say when asked for something it can't do?
- Who does it act as, and through what? (For an AI feature: the signed-in user, through the product's own API, never the database directly.)
- What happens before it changes anything?
- What text is untrusted, because anyone could have typed it?
- What does the screen say when something is missing or a limit is reached?
- How do the tests work without calling a real external service?
- What would make you say "not done" even if the tests pass?

## After

Read the changes in your diff viewer and fix anything the agent got wrong.
