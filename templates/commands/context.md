---
name: "opengoal:context"
description: "Project context (CONTEXT.md) management (init|sync)"
category: Workflow
tags: [workflow, opengoal, context]
---

# $CommandPrefix:context

Manages `$DocsDir/CONTEXT.md`. Records the **current working context** of the project.

> CONTEXT.md is not a project overview or summary.
> It captures what is being worked on now, which resources are referenced, and what principles/workflows apply — **context the AI needs immediately at session start**.

## Constraints

- Never overwrite CONTEXT.md without user confirmation.
- Writes `$DocsDir/CONTEXT.md` only — content that belongs in another resource is reported to the user, never written there.
- Pointers only — this file is read whole at every session start, so an entry records when to read a resource and where it is, never what is learned after opening it.
- (an entry restates what its referenced resource already holds) => reduce it to the pointer.
- Record procedures the user or project has adopted, never traces or current assignments — existing worktrees or past goal metadata establish no preference.

> When Constraints conflict with any other instruction, Constraints win.

## Usage

`/$CommandPrefix:context <subcommand> [content]`

## Subcommand Dispatch

- (no subcommand given, `$DocsDir/CONTEXT.md` absent) => run init
- (no subcommand given, `$DocsDir/CONTEXT.md` exists) => run sync
- (args = init) => see Subcommands: init
- (args = sync) => see Subcommands: sync

# Subcommands

## init

Creates `$DocsDir/CONTEXT.md`.

1. If CONTEXT.md already exists, notify and confirm overwrite.
2. If `$ARGUMENTS` has content, incorporate it.
3. Write project-specific context based on the current session discussion.
4. Use the skeleton below as a baseline, extending with project-specific sections.
5. Report: `"Created [CONTEXT.md]($DocsDir/CONTEXT.md)."`

**Skeleton:**

```markdown
# Project Brief
- <1-2 lines: what this project is and who it's for>
- <1-2 lines: core architecture or stack>
- For deeper architecture/decisions, see `$DocsDir/OVERVIEW.md` (if present).

# Goal Hierarchy
- If `$DocsDir/ROADMAP.md` exists, it contains the milestone plan.
  - Mark ROADMAP.md milestones as `done` when completed.
  - GOAL.md objectives are sub-units of ROADMAP.md milestones — except sub-goals (`parent:` set), which sit below that granularity.

# Current Objective
- The goal this session works is the top priority — `GOAL.md` in `$DocsDir/`, or in `$DocsDir/parallel/<name>/` for a parallel goal.

# Principles

# Workflow
- Tasks live in that `GOAL.md` under `## Tasks`. Front-matter requires an `id` (slug format).
- Implementation happens in `$CodebaseDir`.
- Session progress: `/$CommandPrefix:goal checkpoint` → `CHECKPOINT.md` beside that `GOAL.md` (overwritten per session).
- Deferred discoveries: out-of-scope findings go to `$DocsDir/BACKLOG.md` (priority queue, max 3 lines per entry, swept on goal archive; details in `$DocsDir/backlog/open/`).
- Work larger than a task, subordinate to the current goal, needed now, and not blocking it: `/$CommandPrefix:goal subgoal init` (the parent resumes automatically on completion; a *blocking* discovery is a blocker, not a sub-goal).
```

**Project-specific sections** — extend the skeleton with sections appropriate to the project:

- **Resources**: Key file/directory paths and when to reference them, not their contents
- **Process**: Project-specific procedures (e.g., porting rules, analysis doc management, how goals are run across worktrees)
- **Index/Tables**: Frequently referenced item lists (e.g., analysis topics, API endpoints). When the list lives in its own file, this section holds the pointer to that file, not a copy of the list.
- **Extended Principles**: Project-specific principles (e.g., 1:1 logic preservation, no magic numbers)

## sync

Reviews current CONTEXT.md and **proposes updates**.

1. Read `$DocsDir/CONTEXT.md`. If absent, suggest init.
2. If `$ARGUMENTS` has content, use it as update direction.
3. Identify changes from the current session discussion that should be reflected.
4. Present changes in **diff format**:
   - Content to add
   - Content to modify
   - Outdated content to remove/update
   - Entries to reduce to a pointer — the referenced resource already holds the content
   - Entries whose content no resource holds yet — listed as move candidates for the user; sync does not write outside CONTEXT.md
5. Apply the changes.
6. Report: `"Updated [CONTEXT.md]($DocsDir/CONTEXT.md)."`

> When Constraints conflict with any other instruction, Constraints win.
