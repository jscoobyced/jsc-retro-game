# AI SDLC base

A tool-neutral starter kit for building software with coding agents, using one lifecycle for every change: **Plan, Design, Build, Test, Deploy, Maintain**. It is plain markdown: copy what you need into a project and replace the `{{PLACEHOLDERS}}`.

It captures the process, the documents, the prompts, the agents and the lessons of building software with coding agents.

## What's inside

| Folder                                           | What                                                                                                                                                                   | Use it to                                     |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| [guides/](guides/)                               | The lifecycle, repo-as-memory, harness engineering, working safely, team workflow, lessons learned                                                                     | Understand why and how                        |
| [prompts/](prompts/)                             | Default prompt for every stage and utility, with the commit message and whether to use a fresh session                                                                 | Copy and paste                                |
| [skills/](skills/)                               | One skill per stage (with bootstrap for a new project), plus split-spec, improve-harness, prepare-main, parallel-worktrees, merge-changes and a design-system template | Load into your agent as reusable instructions |
| [agents/](agents/)                               | reviewer, ui-check, independent-reviewer, integration-reviewer                                                                                                         | Register as subagents or roles                |
| [templates/](templates/)                         | intent, spec, spec-area, plan, REVIEW, STANDARDS, IMPROVE, STATUS, TECH_STACK, report formats, hooks and CI recipes                                                    | Start each document from the right shape      |
| [guides/placeholders.md](guides/placeholders.md) | Every `{{PLACEHOLDER}}` and what to put in it                                                                                                                          | Fill in the kit for your project              |
| [templates/AGENTS.md](templates/AGENTS.md)       | Root instructions template                                                                                                                                             | Start your repo's `AGENTS.md` from it         |
| [guides/adoption.md](guides/adoption.md)         | How to put the kit in a new or existing repo, and what to tailor                                                                                                       | Start here                                    |

## The lifecycle at a glance

| Stage                           | Output                                                   | Skill                          | Prompt                                                                                     | Commit                              |
| ------------------------------- | -------------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------ | ----------------------------------- |
| 0 Bootstrap (new project, once) | TECH_STACK, AGENTS.md and the other supporting documents | bootstrap                      | [0-bootstrap](prompts/0-bootstrap.md)                                                      | `Bootstrap: supporting documents`   |
| 1 Plan                          | `intent.md`                                              | plan-intent                    | [1-plan](prompts/1-plan.md)                                                                | `Plan: intent.md agreed`            |
| 2 Design                        | spec updated                                             | design-spec                    | [2-design](prompts/2-design.md)                                                            | `Design: spec.md`                   |
| 3 Build                         | `plan.md`, then code                                     | build-plan, build-implement    | [3-build-plan](prompts/3-build-plan.md), [3-build-implement](prompts/3-build-implement.md) | `Build: plan.md`, `Build: <change>` |
| 4 Test                          | checks green, `ui-check.md`                              | test-verify                    | [4-test](prompts/4-test.md)                                                                | `Test: checks and ui-check`         |
| 5 Deploy                        | `review.md`, fixes, improved harness, merge              | deploy-review, improve-harness | [5-deploy-review](prompts/5-deploy-review.md)                                              | `Deploy: review fixes`              |
| 6 Maintain                      | ideas in `STATUS.md`                                     | maintain                       | [6-maintain](prompts/6-maintain.md)                                                        | `Maintain: ideas for later`         |

Details, rules and the authority order (intent over spec over plan) are in [guides/lifecycle.md](guides/lifecycle.md).

## Adopt it

Read [guides/adoption.md](guides/adoption.md). It is the one place that says how, for a new project (it starts when you write the first `intent.md`) and for an existing one, with ready values for client-side, server-side and backend projects. The short version:

1. Put the kit at `docs/ai-sdlc/`, kept together: its files link to each other.
2. New project: write the intent, then [bootstrap](prompts/0-bootstrap.md). Existing project: write the baseline spec from the code.
3. **Run the harness before the first Build**: [harness-setup](prompts/harness-setup.md), or the [lite harness](templates/lite-harness.md).
4. Run each change through the six stages on its own branch, in `docs/changes/<branch>/`. For several changes at once, see [guides/team-workflow.md](guides/team-workflow.md).

## Wire it into your harness

The files are portable markdown with a small `name` and `description` frontmatter. How you load them depends on the tool:

- **Skills:** copy `skills/*` to wherever your tool reads skills (a skills folder, rules, custom commands or slash commands). Where there is no skills feature, paste the skill into a rule or into the prompt, or reference it from AGENTS.md ("when planning a change, follow `skills/plan-intent/SKILL.md`").
- **Agents:** register each file in `agents/` as a subagent, custom agent or role. The comment at the top of each lists the capabilities it needs: tools, a model different from the builder's, and a guard hook. Where subagents don't exist, run the same prompt in a fresh session.
- **Hooks and CI:** [templates/settings-hooks.md](templates/settings-hooks.md) describes each hook by behavior. The git pre-commit hook and CI work with any agent. Where your agent can't do a hook, say so and rely on those.
- **AGENTS.md:** most tools read it. If yours reads another name, make that file a one-line pointer to it.

## Principles worth keeping

1. **The repo is the memory.** Documents carry knowledge between sessions, people and agents. The chat doesn't.
2. **The spec describes the whole product** as it will be after the change merges. The spec diff is the design.
3. **Constraints and success criteria are checkable.** Always include the unhappy path, and "someone used it end to end".
4. **Fresh session for Build and Review.** A reviewer that built the change is biased.
5. **Review by another model**, report only, one pass per heading, every finding proved.
6. **Standards are enforced by tools**, never weakened to pass, and written by the owner.
7. **Mistakes become rules.** The improve step turns a twice-seen mistake into a check, and logs the once-seen ones.
8. **The owner commits.** The agent drafts, builds and checks.
