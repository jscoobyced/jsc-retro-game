---
name: design-spec
description: Stage 2 (Design). Updates docs/spec.md and the area files in docs/specs/ so they describe the product as it will be once this change merges, raising concerns first. Optionally makes and compares UI mockups. Use after the intent is agreed.
---

# Design: update the spec

**Use when:** the intent is agreed. **Don't use when:** the change has no behavior to describe.

## Inputs

`docs/changes/<branch>/intent.md`, `docs/spec.md`, the area files the change touches, the design-system skill.

## Steps

1. Read the intent and the spec index. Open only the area files the change touches.
2. **List concerns at the top of your reply**, before editing: contradictions, missing decisions, risks, things the intent left silent. Number them. Mark which need the owner's decision and which you propose to settle.
3. Wait for the owner's answers (headless: settle each as a careful developer would and note it under "Decisions" in the intent).
4. Edit the spec and area files so they describe the **whole product as it will be after the merge**. Use [docs/ai-sdlc/templates/spec-area.md](docs/ai-sdlc/templates/spec-area.md) for any new area file, and add it to the index in `docs/spec.md`.
5. A new requirement takes the **next free id**. An id in use never changes or moves.
6. For UI work, make three different mockups as HTML in `docs/mockups/<screen>/` — one subfolder per key screen, from the start — following the spec and the design system, screenshot each beside the HTML, let the owner choose, and record the choice and reasons under Chosen design. The chosen mockup becomes `chosen-design.html` and `chosen-design-<screen>.png` in that subfolder (it never moves); delete the unchosen mockups.
7. Check the spec against the intent's Problem, Constraints and Not in this change. The intent wins if they disagree.

## Output

Updated spec files (and mockups). Tell the owner the **spec diff is the design**: read it. Commit `Design: spec.md`.

## Guardrails

- No code.
- Departures from the design system are explicit and say why.
- Keep the "Not yet" list in the spec in step with the intent's "Not in this change".

Default prompt: [docs/ai-sdlc/prompts/2-design.md](docs/ai-sdlc/prompts/2-design.md). If the spec passes ~800 lines, run split-spec first.
