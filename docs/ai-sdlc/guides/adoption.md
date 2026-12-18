# Adopting the kit

This is the one place that says how to put the kit into a repo. The README only points here.

## 0. Pick your starting point

| You have                     | Go to                                      |
| ---------------------------- | ------------------------------------------ |
| An empty repo, a new project | [A. New project](#a-new-project)           |
| Code, no kit                 | [B. Existing project](#b-existing-project) |

Either way, the order is fixed: **the harness comes before the first Build.** Without a check command, hooks and a review setup, the first change has nothing to catch its mistakes. If you can't do the full harness yet, use the [lite harness](../templates/lite-harness.md).

## One source for each thing

Don't copy the kit's files around. Each file has one home, and everything else points to it.

| What                                                 | Lives in                                                                                                                     | Everyone else                                                                 |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| The kit (guides, prompts, skills, agents, templates) | `docs/ai-sdlc/`, copied or a submodule, kept together because they link to each other                                        | Refer to `docs/ai-sdlc/...`. Never copy `templates/` or the prompts elsewhere |
| Root instructions                                    | `AGENTS.md` at the repo root, started from [templates/AGENTS.md](../templates/AGENTS.md)                                     | Other tools' files (`CLAUDE.md` and so on) are a one-line pointer to it       |
| Documents the project owns                           | `docs/TECH_STACK.md`, `STATUS.md`, `STANDARDS.md`, `REVIEW.md`, `IMPROVE.md`, started from the matching file in `templates/` | These are copied once, then edited. They are the only copies of the templates |
| Per-change records                                   | `docs/changes/<branch>/`                                                                                                     | Read only the current branch's folder                                         |
| The product's description                            | `docs/spec.md` and `docs/specs/`                                                                                             | Never restated in a plan or in AGENTS.md                                      |

## A. New project

The lifecycle starts when someone writes an `intent.md`. Nothing else has to exist first.

1. `git init`, and copy the kit to `docs/ai-sdlc/`.
2. Make a branch named after the first change, for example `first-version`. Write `docs/changes/<branch>/intent.md` with [prompts/1-plan.md](../prompts/1-plan.md). With no spec yet, say what the product is, who uses it and what kind of project it is (see the profiles below).
3. **Bootstrap** with [prompts/0-bootstrap.md](../prompts/0-bootstrap.md) (skill: `bootstrap`). From the intent alone it proposes the stack and drafts the supporting documents:
   `docs/TECH_STACK.md`, `AGENTS.md` (placeholders filled from a profile), `docs/STATUS.md`, `docs/REVIEW.md`, `docs/IMPROVE.md`, a draft `docs/STANDARDS.md` for you to edit, and an empty `docs/spec.md` index. It lists its concerns and choices first. You answer, then read the diff.
4. **Run the harness** ([prompts/harness-setup.md](../prompts/harness-setup.md), or the [lite harness](../templates/lite-harness.md)).
5. Continue with stage 2 Design: the first spec is written from the intent. Then Build, Test, Deploy as usual.
6. When the first change merges, run [prompts/reorganize-docs.md](../prompts/reorganize-docs.md).

## B. Existing project

1. Copy the kit to `docs/ai-sdlc/`. Create `AGENTS.md`, `docs/TECH_STACK.md`, `STATUS.md`, `STANDARDS.md`, `REVIEW.md` and `IMPROVE.md` from the templates, filling the stack and commands from what the repo already has.
2. **Write the baseline spec from the code**, on its own branch (`baseline-spec`), before any feature. This change has no new behavior, so its intent is one line: "describe the product as it is".

   ```
   Read the code and docs/changes/baseline-spec/intent.md. Write docs/spec.md and the area files in docs/specs/ so they describe what the product does today, following docs/ai-sdlc/templates/spec.md and spec-area.md. Give every requirement an id. Describe only what the code does, and list in "Not yet" and in your reply anything that looks like a bug or a gap. Change no code. Leave the commits to me.
   ```

   Read the spec diff against how you know the product to behave. It will be wrong in places, and the first review of a feature will find more.

3. Run the harness, or the [lite harness](../templates/lite-harness.md), on a `harness` branch.
4. Run the first feature through the six stages.

## Minimal adoption: fill the placeholders from a profile

Start from the profile closest to your project, then change what doesn't fit. Anything marked "drop" can be deleted from AGENTS.md and ignored.

| Placeholder                                          | Client-side (web or mobile UI)                                  | Server-side (renders pages, has a database) | Backend API, service, CLI or library                                                        |
| ---------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `{{TEST_KINDS}}`                                     | unit tests, end-to-end tests                                    | unit tests, end-to-end tests                | unit tests, and API or command tests                                                        |
| `{{CHECKS_LIST}}`                                    | formatter, linter with accessibility rules, types, secrets scan | formatter, linter, types, secrets scan      | formatter, linter, types, secrets scan                                                      |
| `{{COVERAGE_MIN}}`                                   | 80                                                              | 80                                          | 80                                                                                          |
| `{{LOCAL_URL}}`, `{{SCREENSHOT_DIR}}`                | required                                                        | required                                    | drop                                                                                        |
| `{{DB_PATH}}`, `{{DB_PATH_VAR}}`, `{{SEED_COMMAND}}` | drop if no local data                                           | required                                    | only with a database                                                                        |
| Design-system skill, `ui-check` agent                | required                                                        | required if it has pages                    | drop. Test uses the no-screen path ([4-test](../prompts/4-test.md))                         |
| `visual-design.md` in the spec                       | yes                                                             | yes                                         | no                                                                                          |
| Intent success criteria                              | "used in a real browser"                                        | "used in a real browser"                    | "used through the real interface (the call, the command, the file), unhappy paths included" |
| Extra Quality ids to add in the spec                 | Q1 to Q5 of the template                                        | the same, plus data-loss rules              | one: every error reply is plain text with a short message, whatever the input               |

Everything else in [placeholders.md](placeholders.md) is the same for all three. Leave a placeholder out only if its row says drop.

## Onboarding checklist: what must be tailored per repo

The kit's defaults are generic on purpose. These files only work once someone has made them specific to the project, and the review is weak until they are:

- [ ] `docs/STANDARDS.md`: read the defaults, delete what doesn't apply, add the owner's own rules, languages and tools.
- [ ] `docs/REVIEW.md`: add the project's own Important cases (for example the invariants the product must never break).
- [ ] `AGENTS.md`: every placeholder filled, and the base branch right.
- [ ] `docs/TECH_STACK.md`: real commands that work on every operating system the team uses.
- [ ] Hooks and CI exist, or the lite harness is in and says what is missing.

Check no placeholder is left in the project's own files:

```
grep -rn '{{' AGENTS.md docs --include='*.md' --exclude-dir=ai-sdlc --exclude-dir=changes
```

Anything it prints is either filled in next or deleted. (Quote the globs: in zsh an unquoted one that matches nothing stops the command.)
