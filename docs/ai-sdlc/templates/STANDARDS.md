<!--
TEMPLATE: docs/STANDARDS.md
The owner writes this in their own words: what they like, what they won't accept and what good looks like. These defaults are generic so that the first review has something to check against.
ONBOARDING: this file MUST be tailored when the kit is put in a repo. Delete what doesn't apply, make the rest specific (languages, tools, naming), add your own rules, and delete this comment. Until you do, the review's "Follows STANDARDS.md" pass is weak. Agents never edit this file. They may suggest changes.
-->

Follow these coding guidelines:

## Readability

- Be thoughtful and careful about naming things so that code is expressive and easy to read
- Don't comment out unused code; delete it
- Favor short functions and methods with one purpose, and one statement per line
- Make code readable so that only very short comments are needed, and mostly comment the why
- Clean abstractions with clear separation of concerns, but don't abstract before it's needed
- Don't share a name between a helper and a parameter or variable in the same scope

## Input and errors

- Treat everything from outside the program (a request, a file, a command line, an environment variable) as untrusted: check its type, shape and range before using it
- A bad input gets a clear, specific error message and the right status or exit code. It never crashes the program, hangs it or half-applies a change
- Don't swallow an error, and don't catch one only to ignore it. Handle it where something useful can be done, and report it where someone will see it
- Say what is accepted ("a date like 2026-01-31"), not just what is wrong

## Data

- Keep each rule in one place. If the backend and the frontend both apply it, share the test cases
- A value that can be worked out is worked out, not stored a second time
- Store money, time and units in one agreed form, and convert only at the edges
- Never delete a user's data without being asked, and make destructive actions say what they will do

## Tests

- Every requirement id in the spec has a test that would fail if it were false, including the unhappy path
- Avoid brittle tests that are tied to implementation specifics
- Name test data after the test, so tests can't find each other's data
- A test that passes on the second run still failed for a reason: find it

## Security

- No secrets, tokens or personal data in code, logs, errors or test fixtures
- Anything a person types is shown as plain text, never run or rendered as markup
- A check on who or where a request came from must not trust a value the sender sets

## Dependencies and changes

- Prefer a popular, well-supported library to custom code. A new dependency needs a reason in the plan
- Keep a change to what its intent asks. Note anything else you notice in `docs/STATUS.md` under Ideas for later
