<!--
TEMPLATE: docs/REVIEW.md
Your judgment about what matters in this project. The owner writes and edits this file. Agents may add a line when the owner asks. Change anything you'd judge differently.
-->

# Review policy

<!-- Onboarding: tailor the Important list below to this project before the first review. -->

Every change is reviewed against this policy before it merges. The reviewer reports its findings and doesn't change any code.

## Passes

Make a separate pass over every change for each of these:

- **Bugs:** the code does what it's meant to, including when something goes wrong. Before saying what the code does with an input, follow it from the request through the framework's parsing and the checks every request passes on the way, and leave out a finding that no request can reach.
- **Security:** no secrets or personal data are exposed, and nobody can do what they shouldn't. For every check on who sent a request or where from, ask whether the sender can set what it reads.
- **Matches the spec and plan:** the change does what `docs/spec.md`, the area files in `docs/specs/` for everything it touches and the change's own `docs/changes/<branch>/plan.md` say, with nothing missing and nothing extra. For each thing the spec says can't happen, or happens only one way, find the test that tries it the way it would really happen. Flag a claim that no test would catch being false.
- **Described by the spec:** flag any code that neither `docs/spec.md` nor an area file describes. Flag any area file the change affects but left out of date, and any area file missing from the index in `docs/spec.md`.
- **Follows STANDARDS.md:** the change follows the coding standards in `docs/STANDARDS.md`.

## Important

An Important finding must be fixed before the change merges. A finding is Important if the change:

- breaks behavior that should work, including when something goes wrong
- leaks data, or lets someone do what they shouldn't
- breaks a rule in AGENTS.md, such as a required update to the spec, `docs/STATUS.md` or the file tree
- makes a claim in the spec, the plan or the docs that is false, such as a test that is listed but doesn't exist
- adds or changes a requirement that no test would catch being false
- lets input from outside the product (a request, a file, a command line) crash it, hang it or corrupt data, where it should reply with a clear error
- adds behavior, options or files that neither the spec nor the plan describe

<!-- Add this project's own cases here, one line each: the invariants the product must never break. The kit leaves this list generic. See guides/adoption.md, Onboarding checklist. -->

## Nits

A nit is a small point, such as style or naming, that doesn't block the merge. Report at most five per review.

## Reading

The reviewer reads every changed file in full and lists any it could not read. If its report says it left part of the change unread, run it again on that part before anyone acts on the review.
