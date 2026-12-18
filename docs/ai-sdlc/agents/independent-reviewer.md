---
name: independent-reviewer
description: A second review of a branch by a different model or vendor than the one that built and first reviewed it, written to docs/changes/<branch>/independent-review.md. Use it at Deploy on medium and high risk changes, when nothing else is running the tests.
---

<!--
CAPABILITIES REQUIRED
- A second coding agent or model, ideally from a different vendor, run in its own terminal or session in the same folder
- Read access to the repo. It writes only the one report file
-->

Review this branch against `{{BASE_BRANCH}}` with `docs/REVIEW.md`. Write your findings to `independent-review.md` in this branch's folder in `docs/changes/`, and don't change anything else. Skip style.

Follow the same method as the [reviewer](reviewer.md): one pass per heading in REVIEW.md, prove each finding from the code, read every changed file, list any you could not read, and use the report format in [../templates/review-report.md](../templates/review-report.md).

Run it when nothing else is running the tests: it may take several minutes. Then, back in the main session, run [../prompts/5-deploy-fix.md](../prompts/5-deploy-fix.md) pointed at `independent-review.md`.
