---
description: Split a long spec.md into a short index plus one file per product area in docs/specs/
---

# Split a long spec by product area

When `docs/spec.md` passes about 800 lines.

Split docs/spec.md by product area. Keep docs/spec.md at the same path as a short summary of the whole product with an index, and move the detail into one file per area in docs/specs/, such as docs/specs/deals.md. Don't change what the spec says, only where it lives. Update AGENTS.md: read docs/spec.md first, then only the area files the current change touches, and keep the files that a change affects up to date in the same change. Update docs/REVIEW.md so its spec checks cover the area files. Don't change any code.
