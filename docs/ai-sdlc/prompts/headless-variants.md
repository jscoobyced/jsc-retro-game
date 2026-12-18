# Headless variants

For a cloud agent, a batch job or any run where nobody can answer questions. Same stages as [the lifecycle](../guides/lifecycle.md), under the same numbers, but the agent decides as a careful developer on the team would and records its decisions. A script supplies `{{BRANCH}}`, `{{INTENT}}` and `{{BASE_BRANCH}}`.

Rules for the harness that runs them:

- **Who commits.** Nobody is there to commit, so the runner commits and pushes after each stage with that stage's standard message from the [prompt index](README.md). The agent never commits, so "Leave the commits to me" in these prompts means the runner.
- **Improve and merge stay with a person.** There is no headless prompt for the improve routine or the merge, on purpose. A person runs them after the pre-merge check below.
- Only the repo owner can start a run, so nobody else's issue or label text can.
- The runner's prompts and scripts always come from the default branch, never from the branch being worked on, so a change can't rewrite its own rules.
- A change can't edit protected test files (for example the files that check the books balance).
- The runner posts its own status check, because pushes made with the workflow's token don't start CI.
- Restart from the stage that stopped, not from the top.

## 1 Plan

```
Create docs/changes/{{BRANCH}}/intent.md with the intent below. Then read it with docs/spec.md. You're working headless, so nobody can answer questions: where anything is unclear, decide as a careful developer on this team would, and add each decision to the end of the intent under a heading "Decisions", one line each, at most five. Leave the commits to me.

{{INTENT}}
```

## 2 Design

```
Read the intent for this branch, in docs/changes/, and update docs/spec.md and the area files in docs/specs/ so they describe the product with this change, as it will be once it's merged. Add an area file if the change needs one. Use the design-system skill. If you have concerns, settle each one as a careful developer on this team would and note it under "Decisions" in the intent. Leave the commits to me.
```

## 3a Build: plan

```
Read the intent for this branch, in docs/changes/, with docs/spec.md, and write plan.md beside the intent with four sections: Files that change, Order of work, Risks and Proof. Proof lists the unit and end-to-end tests. The plan ends with the build, since ui-check and the review come later. Don't write any code yet. Leave the commits to me.
```

## 3b Build

```
Implement the plan.md for this branch, in docs/changes/, following its order of work. Write the tests in its Proof section and run them as you go. Leave the commits to me.
```

## 4 Test

```
Run {{FAST_CHECK_COMMAND}} and fix failures until it passes. Then use the ui-check agent to check the pages this change adds or changes, signed in. Fix the problems it found that this change caused, then run {{FAST_CHECK_COMMAND}} again. Write ui-check's last report to ui-check.md in this branch's folder in docs/changes/. Leave the commits to me.
```

## 5 Deploy: review (a fresh session)

```
Use the reviewer agent to review this branch against {{BASE_BRANCH}}. Report only, skip style. Write its report, as it gave it, to review.md in this branch's folder in docs/changes/, and change nothing else.
```

## 5 Deploy: review fix

```
Fix the Important findings in this branch's review.md, in docs/changes/. Run {{FAST_CHECK_COMMAND}} when you're done. Leave the commits to me.
```

## Bring a branch up to date

```
This branch is behind {{BASE_BRANCH}}. Run git merge origin/{{BASE_BRANCH}}. If git stops on conflicts, resolve each one so that both changes keep working, reading both changes' intents in docs/changes/. Then run {{FAST_CHECK_COMMAND}} and fix failures until it passes. Leave the commits to me.
```

## Review a pull request a person opened

```
Use the reviewer agent to review this branch against {{BASE_BRANCH}} (origin/{{BASE_BRANCH}} here). Report only, skip style. Write its report, as it gave it, to review-report.md at the top of the repo, and change nothing else.
```

## Before merging a headless change

A person reads the change and the review, checks out the branch, and runs the **full** check, because the runner used the fast one. In one real run, eight end-to-end tests the runner wrote failed locally, all mistakes in the tests. Merge one change at a time, and let the runner bring the others up to date between merges.
