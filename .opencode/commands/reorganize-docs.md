---
description: Setup (once) — reorganize the docs as repo memory after the first change is merged
---

# Setup: the repo as memory

Run once, when the first change has been merged and before the second starts.

Please reorganize the docs, ready for future changes. The first change's intent.md and plan.md are already in docs/changes/<first-change>/, so leave them there. Rewrite docs/spec.md so it describes the whole product as it stands today, bringing in the problem statement from the intent and removing anything that makes the intent the authority. Update AGENTS.md: spec.md is the first thing to read, each change has a folder docs/changes/<branch name>/ with its intent.md and plan.md, and only the current change's folder gets read. Add a line to docs/REVIEW.md to flag code that spec.md doesn't describe. Don't change any code.
