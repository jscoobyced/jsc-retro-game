---
name: build-plan
description: Stage 3a (Build, plan). Writes docs/changes/<branch>/plan.md with exactly four sections (Files that change, Order of work, Risks, Proof) so a fresh agent can build from it alone. Use after the spec is updated and before any code.
---

# Build: write the plan

**Use when:** intent and spec are agreed. **Don't use when:** the change is trivial enough to build directly.

## Steps

1. Read the intent, `docs/spec.md` and the area files the change touches, and the existing code the change will touch.
2. Write `plan.md` from [docs/ai-sdlc/templates/plan.md](docs/ai-sdlc/templates/plan.md):
   - **Files that change:** existing and new, with what changes in each. If work will be split between agents, group the files by part, start with "what the parts agree on" (routes, shapes, messages, signatures) so no two agents edit the same file.
   - **Order of work:** phases, each small enough for one session, each ending with the fast check passing.
   - **Risks:** what could break, which step is riskiest, what you decided against.
   - **Proof:** the unit and end-to-end tests, with the spec ids they prove, including unhappy paths and speed budgets.
3. Name the baseline commit. List every test that states something the change alters, found by searching all tests, not just the area's.
4. The plan **ends with the build**. UI check, review and the improve step come later.
5. Don't write code. No commits in the plan.
6. Invite the owner to question it: What could this break? Which step is riskiest? What did you decide against? Revise until another engineer could build from the intent, spec and plan alone.

## Output

`plan.md`. Commit `Build: plan.md`.

Default prompt: [docs/ai-sdlc/prompts/3-build-plan.md](docs/ai-sdlc/prompts/3-build-plan.md).
