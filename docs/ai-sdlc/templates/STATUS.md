<!--
TEMPLATE: docs/STATUS.md
The first stop for a person or an agent: how to run it, what is done, what is open, ideas for later. Keep it short and current. Update it when a piece of work finishes.
-->

# Status

## Where we are

One paragraph: what exists, what the latest change was, and whether the check command passes.

## How to run it

```
{{INSTALL_COMMAND}}      # once
{{DEV_COMMAND}}          # run on this computer
{{CHECK_COMMAND}}        # everything, before calling work finished
{{FAST_CHECK_COMMAND}}   # without the slow tests, as you go
{{SEED_COMMAND}}         # reset the data to the sample data
```

## Done

One short section per merged change, newest last, with its folder in `docs/changes/`. What it added, the decisions that surprised, and what the review found.

## Review notes

Findings from each review and what became of them. Mark a finding fixed when it is.

## Harness

What the checks, hooks and CI do today, and what the last improve run changed.

## Ideas for later

One line each. Written after using the product (Maintain). These become the next intents.

-
