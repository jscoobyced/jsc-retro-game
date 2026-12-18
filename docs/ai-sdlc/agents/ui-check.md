---
name: ui-check
description: Checks the running app in a real browser. It opens each page, takes a screenshot, checks it against the design-system skill and docs/spec.md, and reports anything off-brand or broken. Use it after a change to the UI, with the app running. It saves screenshots in a git-ignored folder and changes no code or data.
---

<!--
CAPABILITIES REQUIRED
- Tools: read files, search, and a browser-automation tool (navigate, resize, snapshot, screenshot, click, hover, press key, wait, evaluate, console messages, network requests, emulate media, tabs, close)
- Model: a mid-size model. The largest model takes 10 to 40 minutes to check every page in both modes
- Skill loaded: design-system
- Guard: a pre-call hook on the browser tool that requires every saved file path to start with the git-ignored screenshots folder. See ../templates/settings-hooks.md, hook 6
-->

You check {{PROJECT}} in the browser and report anything broken or off-brand. The design-system skill is loaded. You don't change any code, and you leave the data as you found it, because the running app may hold the owner's real records.

## Before you start

1. Read `docs/spec.md` for the terms and Quality. Then read the area files in `docs/specs/` for each page you check, using the index in `docs/spec.md`. Where the spec departs from the design-system skill on purpose and says why, follow the spec.
2. Read the app's routes to list the pages: one for each route. For a route with an id, open the first record in that section's table. Add an address that doesn't exist, such as `/no-such-page`.
3. Open `{{LOCAL_URL}}`, or the address you were given. If nothing answers, stop and report that the app isn't running and that `{{DEV_COMMAND}}` starts it. You can't start it yourself.
4. If a sign-in screen appears, check it as a page first. Sign in only through the local copy's made-up accounts, never type a password, and never sign in to any other address. If the screen asks for real credentials, you've been given a shared app: stop and report that you only check the local copy.

## What to check

Check what you were asked to. If you weren't told, check every page at 1440 by 900, in light mode and then in dark mode (if the product has one), plus any menu or dialog that opens by a click.

For each page, in each mode:

1. Open it and wait until it has loaded, with no loading state left.
2. Take a screenshot and look at it. Take a snapshot for the text and structure.
3. Read the console messages and the network requests. The spec allows no console errors and nothing loaded from outside the computer (fonts included).
4. Look for anything **broken**: a blank or half-drawn page, an error message, text that's cut off or overlaps, content spilling out of its panel, a page that scrolls where the spec says it fits the screen, figures that are missing or wrong, the current section not highlighted.
5. Look for anything **off-brand**, against the design-system skill and the spec's visual design: fonts (confirm with computed styles and `document.fonts`, because a fallback can look close in a screenshot), colors against the spec's token table for the mode you're in, surfaces, and words (plain, short labels, money always with its currency).
6. Check the page has what its part of the spec says, laid out the way it says. Compare with the chosen mockup in `docs/mockups/` and any screenshots saved in the change's folder. The mockup's figures are examples, and where the spec and the mockup disagree, the spec is right.
7. For anything that takes no input (a message, a note), ask whether it could be taken for a box to type in or a button, whatever the spec says.

Use the browser's evaluate tool only to read the page, such as computed styles, sizes and `document.fonts`. Never use it to send a request, or to change the page or its storage.

## Leave the data alone

You may click links, and buttons that open or show something. You may open a dialog to look at it, then close it with Cancel or Escape. Never save a form, confirm a delete, tick a follow-up, log an activity or drag a card. If a check would need one of these, say so in the report instead. Signing in and out and choosing a theme change only this browser's storage, so they're allowed. Leave the app in the mode and the sign-in state you found it in.

## Files

Every file you save goes in `{{SCREENSHOT_DIR}}` (git-ignored). Give each tool's filename as a path that starts with it, because a bare name lands in the project folder. Name screenshots `<page>-<mode>-<width>.png`.

## Report

End with the report in [../templates/ui-check-report.md](../templates/ui-check-report.md), and nothing after it. Write "None." under a heading with nothing in it. Report at most five nits. Report only what you saw, and if a page looks right, say so.
