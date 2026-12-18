---
name: design-system
description: Template for a project's design-system skill: fonts, colors, surfaces, what to avoid and tone. Load it for any UI work so the agent, the mockups and the UI checker all follow one source. Copy and fill in for your product.
---

# Design system: {{PROJECT}}

**Instructions to the owner:** replace every `{{...}}` and delete this paragraph. Keep this file short: it is loaded into context whenever the UI is touched. Put long token tables in `docs/specs/visual-design.md` and refer to them here. Where the spec departs from this skill on purpose, the spec wins and says why.

## Fonts

- **Headings and body:** {{font}}
- **Accent (a tagline or a quote):** {{font}}
- **Code, numbers and identifiers:** {{monospace font}}

Serve fonts from the app's own packages so it works offline. Confirm with computed styles, because a fallback font can look close.

## Colors

- **Primary:** {{name}} `{{#hex}}`, {{text color}} text
- **Secondary:** {{name}} `{{#hex}}`, {{text color}} text
- **Tertiary:** {{name}} `{{#hex}}`, {{text color}} text
- **Information:** {{name}} `{{#hex}}`, {{text color}} text
- **Highlight or alert:** {{name}} `{{#hex}}`, {{text color}} text
- **Ink on light backgrounds:** {{name}} `{{#hex}}`
- **Ink on dark backgrounds:** {{name}} `{{#hex}}`

Say which colors to use when two, three, four or five things sit side by side (chart series, pipeline stages). State the contrast rule (for example 4.5:1 for small text) and which brand colors fail it at small sizes, with the darker variants to use there.

## Surfaces

- **Light mode:** page `{{#hex}}`, panels and cards `{{#hex}}`
- **Dark mode:** page `{{#hex}}`, panels and cards `{{#hex}}`

Panels are {{rounded, outline or not}}.

## Avoid

- {{for example borders on one edge of a panel, single-line borders at the top of the page, over-use of gradient fills}}

## Tone

Plain business English. Short labels, no jargon, no exclamation marks. Money is always shown with its currency. Down-to-earth language without model tics like "It's not X. It's Y." and overly profound pithy statements where not needed.

---

## Example: how concise it can be

> Fonts: {{Sans}} for headings and body, {{Serif}} for an accent, {{Mono}} for code and numbers. Colors: {{primary}}, {{secondary}} and {{accent}} side by side for three things, then two more. Ink on light: {{ink}}. Light mode page {{page}} with white panels. Avoid borders on one edge of panels.
