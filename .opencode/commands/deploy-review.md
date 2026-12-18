---
description: Stage 5 (Deploy, review) — review the branch in a fresh session, report only
---

# Stage 5: Deploy, review

**Start a fresh session.** A reviewer that remembers building the change is a biased reviewer.

Use the reviewer agent to review this branch against main. Report only, skip style. Write its report, as it gave it, to review.md in this branch's folder in docs/changes/, and change nothing else.

Without a reviewer agent:

Review this branch against main with docs/REVIEW.md. Make a separate pass for each heading. Report only, skip style. Don't change any code.

If the report says it left part of the change unread, run it again on that part before acting on it.

Read the report. The review can find Important bugs that every test missed. That's what the stage is for.
