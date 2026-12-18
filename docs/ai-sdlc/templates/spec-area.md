<!--
TEMPLATE: docs/specs/<area>.md
One file per product area. Requirement ids are short and permanent: pick a letter or two per area (G for products, Q for quotes) and number from 1. Link between areas with the id: [Q11](quotes.md#lines).
Delete these comments.
-->

# Spec: {{Area}}

Part of the [spec](../spec.md), which has the summary, the terms, the quality rules and the index of every area file.

## {{Topic}}

- **X1.** One testable statement, with the numbers and the messages in it. "A name is required and unique, ignoring case. Spaces at either end are dropped first. At most 200 characters."
- **X2.** What happens on the unhappy path, with the exact message shown. "A taken name gets 'A product with this name already exists' beside the field."
- **X3.** What is kept, what is never deleted, who is recorded.

| Record | Required | Other fields | Defaults |
| ------ | -------- | ------------ | -------- |
|        |          |              |          |

## Screens

### {{Screen}}

Layout in words, in the order a person sees it: title and actions, then controls, then content. Name the tokens used (not hex values, which live in Visual design). State the empty, loading, error and "no matches" states, and focus after each action.

## Example: the level of detail that worked

> **G9.** Products are archived, never deleted. Archive is on each active product's row and page, and Restore on each archived one's. Neither asks first, because each undoes the other. Archiving shows "Product archived." with a Restore button, so a slip takes one click to put right.
