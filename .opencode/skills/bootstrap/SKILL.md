---
name: bootstrap
description: Stage 0 (new project only). From the first agreed intent.md in an empty repo, proposes the stack and drafts TECH_STACK, AGENTS.md, STATUS, REVIEW, IMPROVE, a draft STANDARDS and an empty spec index. Use once, after plan-intent and before harness-setup.
---

# Bootstrap: the first loop of a new project

**Use when:** the repo has no code and no `docs/spec.md`, and `docs/changes/<branch>/intent.md` is agreed. **Don't use when:** the repo has code (see [adoption B](docs/ai-sdlc/guides/adoption.md#b-existing-project)) or this was already run.

## Steps

1. Read the intent and [docs/ai-sdlc/guides/adoption.md](docs/ai-sdlc/guides/adoption.md). Pick the profile (client-side, server-side, backend API/service/CLI/library) from the intent. If it is unclear, ask.
2. **List the choices you need first**, at most five, each with your recommendation: language and framework, package manager, database (or none), test tools, where it runs. Wait for the owner's answers (headless: decide as a careful developer would and note each under "Decisions" in the intent).
3. Create `docs/TECH_STACK.md`, `AGENTS.md`, `docs/STATUS.md`, `docs/REVIEW.md` and `docs/IMPROVE.md` from `docs/ai-sdlc/templates/`, filling every placeholder from the profile and the stack. List any you couldn't.
4. Create `docs/STANDARDS.md` as a draft marked "DRAFT: owner to edit". The owner writes the final one.
5. Create `docs/spec.md` as an index only. Design writes the requirements.
6. Create the folders and `.gitignore` the stack needs (`.screenshots/`, `dist/`, `coverage/`, `node_modules/`).
7. Show that no placeholder is left (the grep in the adoption guide).

## Output

The supporting documents. Tell the owner to read the diff and edit STANDARDS.md, then run harness-setup. Commit `Bootstrap: supporting documents`.

## Guardrails

- No application code, no hooks, no CI and no check command: harness-setup makes those.
- Prefer popular, well-supported tools to custom code.
- Leave the commits to the owner.

Default prompt: [docs/ai-sdlc/prompts/0-bootstrap.md](docs/ai-sdlc/prompts/0-bootstrap.md).
