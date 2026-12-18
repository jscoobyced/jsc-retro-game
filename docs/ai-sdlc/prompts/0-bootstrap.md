# Stage 0: Bootstrap (new project only)

Run once, in an empty repo, after the first `intent.md` is agreed and before anything else. It turns the intent into the supporting documents every later stage reads. Skip it if the repo already has code (use [existing project](../guides/adoption.md#b-existing-project) instead).

Choose the closest project profile in [../guides/adoption.md](../guides/adoption.md#minimal-adoption-fill-the-placeholders-from-a-profile): client-side, server-side, or backend API, service, CLI or library.

```
Read docs/changes/<branch>/intent.md. This is a new project: the repo is empty apart from docs/ai-sdlc/ and the intent. It is a {{profile}} project.

First list, at the top of your reply, the choices you need me to make, with your recommendation for each: language and framework, package manager, database and access layer (or none), test tools, where it runs, the commands. Ask at most five. Wait for my answers.

Then create:
- docs/TECH_STACK.md from docs/ai-sdlc/templates/TECH_STACK.md
- AGENTS.md from docs/ai-sdlc/templates/AGENTS.md, every placeholder filled from the profile and the stack. List any you could not fill.
- docs/STATUS.md, docs/REVIEW.md and docs/IMPROVE.md from their templates in docs/ai-sdlc/templates/
- docs/STANDARDS.md as a draft from docs/ai-sdlc/templates/STANDARDS.md, trimmed to what fits this stack. Mark it "DRAFT: owner to edit". I will edit it.
- docs/spec.md as an empty index (title, Problem from the intent, empty Not yet, Terms, Quality, Area files). No area files yet: Design writes them.
- the folders and .gitignore the stack needs (including the database file, the secrets file and the screenshots folder)

Don't write application code, the spec's requirements, hooks, CI or the check command: harness-setup does those next. Run the grep from docs/ai-sdlc/guides/adoption.md to show me no placeholder is left. Leave the commits to me.
```

Then read the diff, edit `docs/STANDARDS.md` until it sounds like you, and run [harness-setup](harness-setup.md) (or the [lite harness](../templates/lite-harness.md)). Then go to [2-design](2-design.md).

```
git add .
git commit -m "Bootstrap: supporting documents"
```
