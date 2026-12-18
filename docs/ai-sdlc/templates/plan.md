<!--
TEMPLATE: docs/changes/<branch>/plan.md
Exactly four sections: Files that change, Order of work, Risks, Proof. Write it so a fresh session, or another engineer, can build from the intent, the spec and this plan alone.
The plan ends with the build. Test, review and the improve step come after, so don't plan them here. No commits in the plan: the owner makes them.
Delete these comments.
-->

# Plan: {{CHANGE_NAME}}

This plan turns `intent.md` and the spec already updated on this branch into build work. IDs such as G4 are the spec's requirements. The intent wins over the spec, and the spec wins over this plan.

**Baseline:** the commit this branch started from (`git merge-base`), not "main".

**New dependencies:** none, or each one with the reason and what was checked.

**Things the build adds that the spec doesn't say yet** (and puts in the spec when it does them):

-

## Files that change

### What the parts agree on

<!-- Only when work is split between agents. The contracts between parts, so each can build alone: API routes with request and reply shapes and error messages, function signatures shared across files, component props, query keys. -->

### Existing files

| File | Change |
| ---- | ------ |
|      |        |

### New files

| File | What it holds |
| ---- | ------------- |
|      |               |

### Docs

| File                              | Change                                                                |
| --------------------------------- | --------------------------------------------------------------------- |
| `docs/spec.md`, `docs/specs/*.md` | Already updated on this branch. The build adds anything else it finds |
| `docs/STATUS.md`                  | What was added                                                        |

### Tests that state something this change alters

List every test, not only the area's own, that mentions what changes (for example a count of sections). Only a full search finds them.

## Order of work

Phases. Each is small enough for one session, ends with the fast check passing, and says what it proves.

1. **Phase 1: {{name}}.** What is built, in what order, and which tests are written with it.
2. **Phase 2: ...**

## Risks

What could break, what is hardest, what was decided against and why. Each risk names the phase where it is dealt with.

-

## Proof

| Test | Level             | What it proves | Spec ids |
| ---- | ----------------- | -------------- | -------- |
|      | unit / end-to-end |                |          |

Includes the unhappy paths, the unit tests' speed budget, and the tests that run against the sample data.
