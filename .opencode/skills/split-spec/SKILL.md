---
name: split-spec
description: Splits a long docs/spec.md into a short summary with an index plus one file per product area in docs/specs/, without changing what it says. Use when the spec passes about 800 lines.
---

# Split the spec by product area

## Steps

1. Read `docs/spec.md` and group its requirements by product area (for example one per section or record type). Add `architecture.md` (file tree) and `testing.md` (what tests prove) if absent, plus `visual-design.md` for UI projects.
2. Keep `docs/spec.md` at the same path as a short summary: problem, what the product is, kinds of record, the "Not yet" list, terms, quality rules, and an index of area files.
3. Move detail into `docs/specs/<area>.md` using [docs/ai-sdlc/templates/spec-area.md](docs/ai-sdlc/templates/spec-area.md). **Don't change what the spec says, only where it lives.** Keep every requirement id as is, and fix every cross-link.
4. Update AGENTS.md: read `docs/spec.md` first, then only the area files the current change touches, and update the files a change affects in the same change.
5. Update `docs/REVIEW.md` so the spec passes cover the area files and flag any area missing from the index.
6. Don't change code.

## Output

Commit `Design: split the spec`. Verify with a diff that the union of the new files equals the old spec, apart from headings and links.

Default prompt: [docs/ai-sdlc/prompts/split-spec.md](docs/ai-sdlc/prompts/split-spec.md).
