# The repo as memory

An agent starts every session knowing nothing. Everything it needs to work well must be in the repo, in a layout it can navigate by itself.

## Layout

```
AGENTS.md                      First file every agent reads. Where things are, how to check, the rules.
docs/
  spec.md                      Short summary of the whole product, terms, quality rules, index of area files
  specs/<area>.md              One file per product area, with requirement ids
  STANDARDS.md                 How code is written here (the owner writes it)
  REVIEW.md                    What a review checks (the owner writes it)
  IMPROVE.md                   The routine that improves this harness at Deploy
  TECH_STACK.md                Stack and commands
  STATUS.md                    What is done, how to run it, ideas for later
  mockups/                     Design options and the chosen one (UI projects)
  changes/<branch>/
    intent.md                  What this change is and why
    plan.md                    How it will be built
    review.md                  The reviewer's report
    ui-check.md                The UI checker's last report
    independent-review.md      A second model's review, if used
```

## The rules

- **`spec.md` describes the whole product as it stands today**, never "the change". A change edits the spec files it affects on its own branch, so that once merged the spec is true again.
- **`changes/<branch>/` is a record.** Read only the folder for the current branch. The others are history.
- **No file says "see the chat".** If a decision matters, it is in the intent, the spec or the plan.
- **Keep STATUS.md short and current.** It says how to run the product, what is done, what is open, and ideas for later.
- **Requirement ids are permanent.** Give each requirement in a spec an id (`G4`, `Q11`). A new requirement takes the next free id. An id in use never changes or moves, because other files point to it.

## When the spec gets long

Past about 800 lines, split it. Keep `docs/spec.md` as a short summary with an index, and move detail into one file per product area in `docs/specs/`. Change only where text lives, never what it says. Update AGENTS.md so agents read `spec.md` first, then only the area files the current change touches, and update every affected file in the same change. Use the `split-spec` skill.

Also keep two area files that most projects need:

- `docs/specs/architecture.md`: the file tree and how parts fit. A new file goes in it.
- `docs/specs/testing.md`: what tests exist and what they prove. A new test goes in it.

## Why a "Not yet" list

The spec ends with the things the product deliberately does not do yet. It stops agents and reviewers from "helpfully" adding them, and it is where the intent's "Not in this change" goes once the change is merged.

## Keeping it honest

The review policy has a pass called **Described by the spec**: it flags code that no spec file describes, and any spec file a change affected but left out of date. This is what keeps the memory true.
