---
description: Optional — an independent second review in a fresh session, written to independent-review.md
---

# Optional: independent review

Use it on medium and high risk changes, after the first review fixes, at a time when nothing else is running the tests. A different vendor's coding agent is not configured in this environment (docs/STATUS.md, Harness), so run the independent-reviewer subagent in a fresh session with this prompt:

Review this branch against main with docs/REVIEW.md. Write your findings to independent-review.md in this branch's folder in docs/changes/, and don't change anything else. Skip style.

Back in your main session:

Fix the Important findings in this branch's independent-review.md, in docs/changes/. Run pnpm check when you're done. Leave the commits to me.
