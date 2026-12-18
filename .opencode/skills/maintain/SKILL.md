---
name: maintain
description: Stage 6 (Maintain). Records what the owner noticed while using the product as one-line ideas in docs/STATUS.md, which seed the next intents. Use after a merge, once the product has been used.
---

# Maintain: capture what real use shows

## Steps

1. The owner starts the product the way `docs/STATUS.md` says and uses it like a real user: the main flow end to end, then the edges.
2. Take the owner's notes verbatim. Add them to `docs/STATUS.md` under **Ideas for later**, one line each. Don't fix anything now, and don't invent ideas the owner didn't raise.
3. Check `docs/STATUS.md` still matches reality: how to run it, and anything open. The Done and Review notes sections are written at Deploy, so only correct them if real use showed they are wrong.
4. Commit `Maintain: ideas for later`.

## Output

Updated `docs/STATUS.md`. Each idea can become the Problem of the next intent: go back to plan-intent.

Default prompt: [docs/ai-sdlc/prompts/6-maintain.md](docs/ai-sdlc/prompts/6-maintain.md).
