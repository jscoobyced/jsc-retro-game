---
description: Stage 3a (Build, the plan) — write plan.md so a fresh agent can build from it alone
---

# Stage 3a: Build, the plan

Read the intent for this branch, in docs/changes/, with docs/spec.md, and write plan.md beside the intent with four sections: Files that change, Order of work, Risks and Proof. Follow docs/ai-sdlc/templates/plan.md. Order the work in phases. Proof lists the unit and end-to-end tests. The plan ends with the build, since ui-check, the review and docs/IMPROVE.md come later. Don't write any code yet. Leave the commits to me.

## If the work will be split between agents

Add: "In Files that change, group the files by part, so that each part could be built by a different agent without two of them editing the same file. Start with a section that lists what the parts agree on: routes, shapes, messages and signatures."

## Question the plan

- What could this break?
- Which step is the riskiest?
- What did you decide against?
- Which existing tests state something this change alters?
- What is the baseline we compare against? (name the commit)

Keep revising until another engineer could build from the intent, the spec and the plan alone.
