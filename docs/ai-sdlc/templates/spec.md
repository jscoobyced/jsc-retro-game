<!--
TEMPLATE: docs/spec.md
The SHORT version of the spec: the problem, what the product is, terms and quality rules every area shares, and an index of the area files in docs/specs/. It describes the whole product as it stands today. A change edits the files it affects on its own branch, so that once the change is merged, the spec is true again.
While a Design stage runs, put a "Concerns" list at the top of the agent's reply (not in this file), resolve each, and record the decisions in the spec where they apply.
Give every requirement an id. A new requirement takes the next free id. Ids never change or move.
Delete these comments.
-->

# Spec: {{PROJECT}}

This file is the short version of the spec. The detail is in the [area files](#area-files) in `docs/specs/`. Together they describe {{PROJECT}} as it is today. The look is set by [Visual design](specs/visual-design.md). The stack is in `docs/TECH_STACK.md`.

## Problem

<!-- The problem the product solves, in the words of the first intent, extended by later ones. -->

## What {{PROJECT}} is

<!-- Two or three sentences. Who uses it, how it is run (for example "shared app" and "local copy"). -->

**Sections:**

| Section | What it's for |
| ------- | ------------- |
|         |               |

**Kinds of record:**

- **{{Record}}:** what it is, how it relates to the others, whether it can be deleted.

## Not yet

<!-- Deliberate gaps, one line each. This is where each merged change's "Not in this change" ends up. -->

-

## Terms

| Term | Meaning |
| ---- | ------- |
|      |         |

## Quality

<!-- Rules every area shares, each with an id so reviews can cite them. -->

- **Q1.** Every screen is usable by keyboard and meets the contrast rules in Visual design.
- **Q2.** No console errors on any page.
- **Q3.** Nothing loads from outside the computer when running locally, fonts included.
- **Q4.** Every amount shows with its currency.
- **Q5.** Every action that deletes asks first and says what happens to linked records, unless it can be undone in one click.

## Area files

| File                                             | Covers                                         |
| ------------------------------------------------ | ---------------------------------------------- |
| [specs/architecture.md](specs/architecture.md)   | File tree, parts, how they fit                 |
| [specs/testing.md](specs/testing.md)             | Which tests exist and what they prove          |
| [specs/visual-design.md](specs/visual-design.md) | Tokens, type, components, the design reference |
| [specs/{{area}}.md](specs/{{area}}.md)           |                                                |

## Chosen design

<!-- UI projects: which mockup was chosen, where it lives (docs/mockups/), and why. -->
