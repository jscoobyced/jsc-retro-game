# Default prompts

Copy-paste prompts for each stage. Replace `<branch>` with the change's branch name and `{{...}}` with your project's values. Each file says whether to start a fresh session and which commit to make. Every prompt ends "Leave the commits to me" so the owner stays in control of history.

| Stage                           | Prompt                                          | Session        | Commit message                               |
| ------------------------------- | ----------------------------------------------- | -------------- | -------------------------------------------- |
| Setup                           | [harness-setup](harness-setup.md)               | any            | `Harness: <part>` (one per part)             |
| Setup                           | [reorganize-docs](reorganize-docs.md)           | any            | `Harness: reorganize the docs`               |
| 0 Bootstrap (new project, once) | [0-bootstrap](0-bootstrap.md)                   | any            | `Bootstrap: supporting documents`            |
| 1 Plan                          | [1-plan](1-plan.md)                             | any            | `Plan: intent.md agreed`                     |
| 2 Design                        | [2-design](2-design.md)                         | any            | `Design: spec.md`                            |
| 2 Design (spec over ~800 lines) | [split-spec](split-spec.md)                     | any            | `Design: split the spec`                     |
| 3 Build: plan                   | [3-build-plan](3-build-plan.md)                 | any            | `Build: plan.md`                             |
| 3 Build: implement              | [3-build-implement](3-build-implement.md)       | **fresh**      | `Build: <change>`                            |
| 4 Test                          | [4-test](4-test.md)                             | any            | `Test: checks and ui-check`                  |
| 5 Deploy: review                | [5-deploy-review](5-deploy-review.md)           | **fresh**      | none (report only)                           |
| 5 Deploy: fix                   | [5-deploy-fix](5-deploy-fix.md)                 | same as review | `Deploy: review fixes`                       |
| 5 Deploy: independent           | [independent-review](independent-review.md)     | second tool    | `Deploy: independent review` (after the fix) |
| 5 Deploy: improve               | [5-deploy-improve](5-deploy-improve.md)         | same as review | `Deploy: harness improved`                   |
| 5 Deploy: STATUS                | [5-deploy-fix](5-deploy-fix.md#update-statusmd) | same as review | `Deploy: STATUS.md updated`                  |
| 5 Deploy: CI fix                | [5-deploy-fix](5-deploy-fix.md#when-ci-fails)   | any            | `Deploy: CI fix`                             |
| 6 Maintain                      | [6-maintain](6-maintain.md)                     | any            | `Maintain: ideas for later`                  |
| Team                            | [team-prepare-main](team-prepare-main.md)       | **fresh**      | `Prepare: <what>`                            |
| Team                            | [team-merge](team-merge.md)                     | **fresh**      | `Merge: fix after merging main`              |
| Any                             | [bugfix](bugfix.md)                             | **fresh**      | `Fix: <what>`                                |
| Team                            | [team-bug-rootcause](team-bug-rootcause.md)     | **fresh**      | `Fix: <what>`                                |
| Headless                        | [headless-variants](headless-variants.md)       | per stage      | as above                                     |

Use the stage's skill in `../skills/` if your harness supports skills: it wraps the same prompt with the checks and the template.
