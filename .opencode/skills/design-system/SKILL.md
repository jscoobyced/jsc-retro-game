---
name: design-system
description: Template for a project's design-system skill: fonts, colors, surfaces, what to avoid and tone. Load it for any UI work so the agent, the mockups and the UI checker all follow one source. Copy and fill in for your product.
---

# Design system: app

**Instructions to the owner:** fill in the "to be decided" sections at the first UI Design stage, then delete this paragraph. Keep this file short: it is loaded into context whenever the UI is touched. Put long token tables in `docs/specs/visual-design.md` and refer to them here. Where the spec departs from this skill on purpose, the spec wins and says why.

## Fonts

To be decided at the first UI Design stage; keep this file short when you fill it.

Serve fonts from the app's own packages so it works offline. Confirm with computed styles, because a fallback font can look close.

## Colors

To be decided at the first UI Design stage; keep this file short when you fill it.

Say which colors to use when two, three, four or five things sit side by side (chart series, pipeline stages). State the contrast rule (for example 4.5:1 for small text) and which brand colors fail it at small sizes, with the darker variants to use there.

## Surfaces

To be decided at the first UI Design stage; keep this file short when you fill it.

## Avoid

To be decided at the first UI Design stage. For example: borders on one edge of a panel, single-line borders at the top of the page, over-use of gradient fills.

## Tone

Plain business English. Short labels, no jargon, no exclamation marks. Money is always shown with its currency. Down-to-earth language without model tics like "It's not X. It's Y." and overly profound pithy statements where not needed.

---

## Example: how concise it can be

> Fonts: a sans for headings and body, a serif for an accent, a mono for code and numbers. Colors: primary, secondary and accent side by side for three things, then two more. Ink on light: dark ink. Light mode page light grey with white panels. Avoid borders on one edge of panels.
