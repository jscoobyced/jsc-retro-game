# The six-stage lifecycle

Every change to `{{PROJECT}}`, from a one-line fix to a new product area, goes through the same six stages. Each stage has one input, one output, one default prompt, one skill and one commit. The person owns the commits and the judgment calls. The agent does the drafting, the building and the checking.

| #   | Stage                             | Input                                | Output (in `docs/changes/<branch>/` unless noted)                                                                 | Prompt                                                                                                                                           | Skill                              | Commit message                                     |
| --- | --------------------------------- | ------------------------------------ | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------- | -------------------------------------------------- |
| 0   | **Bootstrap** (new project, once) | The first `intent.md`, an empty repo | `TECH_STACK.md`, `AGENTS.md`, `STATUS.md`, `REVIEW.md`, `IMPROVE.md`, a draft `STANDARDS.md`, an empty spec index | [0-bootstrap](../prompts/0-bootstrap.md)                                                                                                         | `bootstrap`                        | `Bootstrap: supporting documents`                  |
| 1   | **Plan**                          | A rough idea                         | `intent.md`                                                                                                       | [1-plan](../prompts/1-plan.md)                                                                                                                   | `plan-intent`                      | `Plan: intent.md agreed`                           |
| 2   | **Design**                        | `intent.md`, `docs/spec.md`          | Updated `docs/spec.md` and `docs/specs/*` (and mockups if UI)                                                     | [2-design](../prompts/2-design.md)                                                                                                               | `design-spec`                      | `Design: spec.md`                                  |
| 3a  | **Build: plan**                   | intent, spec                         | `plan.md`                                                                                                         | [3-build-plan](../prompts/3-build-plan.md)                                                                                                       | `build-plan`                       | `Build: plan.md`                                   |
| 3b  | **Build: implement**              | plan, intent, spec                   | Code and tests                                                                                                    | [3-build-implement](../prompts/3-build-implement.md)                                                                                             | `build-implement`                  | `Build: <change>`                                  |
| 4   | **Test**                          | Built change                         | Passing checks, `ui-check.md`, screenshots                                                                        | [4-test](../prompts/4-test.md)                                                                                                                   | `test-verify`                      | `Test: checks and ui-check`                        |
| 5   | **Deploy**                        | Tested change                        | `review.md`, fixes, a better harness, a merge                                                                     | [5-deploy-review](../prompts/5-deploy-review.md), [5-deploy-fix](../prompts/5-deploy-fix.md), [5-deploy-improve](../prompts/5-deploy-improve.md) | `deploy-review`, `improve-harness` | `Deploy: review fixes`, `Deploy: harness improved` |
| 6   | **Maintain**                      | The running product                  | Ideas in `docs/STATUS.md`                                                                                         | [6-maintain](../prompts/6-maintain.md)                                                                                                           | `maintain`                         | `Maintain: ideas for later`                        |

Work on a branch named after the change. The branch name is also the name of the change's folder, `docs/changes/<branch>/`.

## Small changes and bug fixes

A fix or a copy change still goes through every stage, but most of the stages are one line. Keep the intent to Problem and Success criteria, skip Design when the spec was already right, skip `plan.md` for a change of about three files or fewer, reproduce a bug with a failing test before fixing it, and still run Test and the review. Use [prompts/bugfix.md](../prompts/bugfix.md). If the fix needs the spec to say something new, it is a feature: use the full stages.

## Rules that hold at every stage

1. **Authority order.** The intent wins over the spec, and the spec wins over the plan. If two disagree, fix the lower one.
2. **The person commits.** Every prompt ends "Leave the commits to me." The agent never commits unless asked.
3. **Fresh session where it matters.** Start a fresh session (clear the context) for Build, for the Review, and for any prompt that must not be biased by earlier reasoning. The documents, not the chat, carry the knowledge.
4. **The documents are the handover.** A fresh agent can build from `intent.md`, `spec.md` and `plan.md` alone. If it can't, the documents are incomplete. Fix the documents, not the chat.
5. **Read the diff.** After Plan, Design and Build, the person reads the change in their diff viewer and fixes what the agent got wrong. For Design, the diff of the spec is the design.
6. **Concerns first.** Plan and Design prompts ask the agent to raise concerns or questions up front (at most three questions at Plan). The person answers, and the answers go into the document.
7. **Report only for reviews.** A reviewer reports and changes nothing. A separate step fixes the Important findings.
8. **The harness comes before the first Build.** If `{{CHECK_COMMAND}}` doesn't exist yet, set it up first ([harness-setup](../prompts/harness-setup.md) or the [lite harness](../templates/lite-harness.md)).
9. **A change is not done until the check command passes** and someone has used the product the way a real user would.

## Stage notes

### 0. Bootstrap (new project only)

In an empty repo the lifecycle starts when the first `intent.md` is agreed. Bootstrap then runs once: it proposes the stack and drafts `TECH_STACK.md`, `AGENTS.md`, `STATUS.md`, `REVIEW.md`, `IMPROVE.md`, a draft `STANDARDS.md` and an empty spec index. Then the harness is set up, and the first change continues at Design. See [adoption.md](adoption.md).

### 1. Plan

Interview or draft until the intent has: Problem, Proposed outcome, Constraints, Not in this change, Success criteria. Success criteria are checkable, and the last one is always "someone used it end to end". See [templates/intent.md](../templates/intent.md).

### 2. Design

Update the spec so it describes the product _as it will be once this change is merged_. List concerns at the top of the reply, resolve each, then read the spec diff. For UI work, make several mockups, screenshot them, choose one, and record the choice and the reasons in the spec. Use the design-system skill.

### 3. Build

Write `plan.md` first with four sections: Files that change, Order of work, Risks, Proof. Question it ("What could this break? Which step is riskiest? What did you decide against?") until another engineer could build from it alone. Then build in a fresh session. For long builds, one phase per session is fine, with a commit after each phase.

### 4. Test

One command, `{{CHECK_COMMAND}}`, runs everything and fails if anything fails. A faster `{{FAST_CHECK_COMMAND}}` leaves out the slow end-to-end tests. Then compare the running product with the chosen mockup and walk the intent's success criteria by hand.

### 5. Deploy

Review with the reviewer agent against the review policy, fix every Important finding, then run the improve routine, then push and wait for CI, then merge. Optionally, add a second review from a different model.

### 6. Maintain

Use the product. Add what you notice to `docs/STATUS.md` under Ideas for later, one line each. Those ideas become the next intents.

## Smaller models, smaller steps

On a small or cheap model, keep each task short: one phase of the plan per fresh session, a commit after each phase, a smaller first scope, and fewer checks at first (add coverage and complexity limits later). The stages stay the same.

## Headless runs

When nobody can answer questions (a cloud agent, a batch job), use the headless variants in [prompts/headless-variants.md](../prompts/headless-variants.md). The agent decides as a careful developer on the team would, and records each decision under a "Decisions" heading at the end of the intent.
