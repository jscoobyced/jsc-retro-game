# Stage 2: Design

Turn the intent into the spec. The spec describes the product _as it will be once this change is merged_. The diff of the spec is your design.

## The spec (first change, no spec yet)

For a new project, bootstrap left `docs/spec.md` as an empty index: fill it in. For an existing project, the baseline spec comes first: see [adoption](../guides/adoption.md#b-existing-project).

```
Read docs/changes/<branch>/intent.md and write docs/spec.md, the short version, and create docs/specs/ with the detail: architecture.md, testing.md, visual-design.md if there is a UI, and one file per product area, with the requirements and the design for {{PROJECT}}. Link each one from the index in docs/spec.md. Follow docs/ai-sdlc/templates/spec.md and docs/ai-sdlc/templates/spec-area.md. Use the design-system skill. Give every requirement an id. List any concerns at the top of your reply.
```

## The spec (every later change)

```
Read the intent for this branch, in docs/changes/, and update docs/spec.md and the area files in docs/specs/ so they describe the product with this change, as it will be once it's merged. Add an area file if the change needs one. A new requirement takes the next free id, and an id in use never changes. Use the design-system skill. List any concerns at the top of your reply.
```

Answer each concern and ask the agent to update the spec. Then check the spec against the problem and open questions in `intent.md`. Read the spec diff.

## Choose the look (UI changes)

```
Make three different mockups of {{the key screens}} as HTML files in docs/mockups/<screen>/ (one subfolder per key screen), following the spec and the design-system skill. Take a screenshot of each with the browser tool and save it beside the HTML.
```

Choose one, then:

```
Record my choice of mockup, number {{n}}, and my reasons in docs/spec.md under Chosen design. Copy it to docs/mockups/<screen>/chosen-design.html and chosen-design-<screen>.png in its subfolder, and delete the unchosen mockups.
```

## Commit

```
git add .
git commit -m "Design: spec.md"
git commit -m "Design: chosen mockup"      # if you chose one
```
