---
name: "opengoal:spec"
description: "Product specs setup for this project (init)"
category: Workflow
tags: [workflow, opengoal, spec]
---

# $CommandPrefix:spec

Sets a project up for product specs. A change to the specs needs no command — the `opengoal-spec` skill carries it.

## Constraints

- (command entry, `opengoal-spec`'s own text not visible in your current context) => load the `opengoal-spec` skill BEFORE surveying, and say so in one line.
- (command entry, `opengoal-spec`'s own text visible) => do not re-read it.
- Visible means the skill's text itself, as read or injected — remembering its rules, or a summary that mentions them, is not visible.
- Never overwrite an existing spec record, guide or checker.

> When Constraints conflict with any other instruction, Constraints win.

## Usage

`/$CommandPrefix:spec init`

- (no subcommand given, or args = init) => run init
- (otherwise) => report that `init` is the only subcommand

## init

1. Read `$DocsDir/CONTEXT.md`.
   - (absent) => stop and suggest `/$CommandPrefix:context init`.
2. Survey `$DocsDir/specs/`, the language and runtime, test and development commands, and any shared tool path CONTEXT.md names.
   - (`$DocsDir/specs/README.md` exists) => steps 3 to 5 cover only what is missing.
3. Ask in one message, with a recommendation for each, only what is undecided:
   - (no ID form in use) the ID form — a name (`tool.bash-timeout`) when several people add specs on parallel branches, otherwise a prefix with a number (`APP-0012`)
   - (no checker) whether to generate one, and where — always ask the location; offer a known shared tool path and `$DocsDir/specs/_tools/`
4. Write `$DocsDir/specs/README.md`, or add to an existing one only what it lacks: the ID form, language, headings, milestone notation, verification methods, evidence location, checker command, where the original needs are recorded.
5. (a checker was requested) => follow `### Checker`.
6. Show these lines as a diff to `$DocsDir/CONTEXT.md` and apply them on confirmation:
   ```markdown
   # Product Specs
   - `$DocsDir/specs/` holds the product specs; `$DocsDir/specs/README.md` is this project's guide to them, including the checker command.
   - Before reading, changing or judging a spec, and before starting, working on, verifying or closing a goal that adds or changes product behavior, load the `opengoal-spec` skill unless its own text is visible, and say so in one line.
   ```
7. Report what was created, the checker command and each case's result.

### Checker

1. Generate the checker in the project's language at the chosen path. It reads the spec records and a list of entries (`ID@rev` or `ID@rev/AC-nn`), uses no Git, and answers complete, valid but incomplete, or invalid.
2. Build a fixture in a temporary directory, in the form the guide sets, and apply the cases one at a time.

loop until (every case gives its expected outcome, or three repairs have failed):
  - (a case fails) => repair the checker, never the case, and run every case again

- (three repairs have failed) => record in the guide that there is no checker, with the draft's path and its failing cases.

| Change to the fixture | Expected |
|---|---|
| A listed `plan` spec keeps a `not-run` criterion | Valid but incomplete, naming the `ID@rev/AC-nn` |
| A criterion has no check, or a check has no criterion | Invalid |
| `pass` with no evidence line for that `ID@rev/AC-nn` | Invalid, naming it |
| An evidence line of rev 1 offered for rev 2 | Invalid |
| `done` with a criterion that is not `pass` | Invalid |
| A listed ID is missing, `draft` or `retired` | Not complete, naming it with the listed rev |
| A listed rev differs from the present rev, or a listed criterion no longer exists | Not complete, naming it |
| A further `pass` line added for a criterion already `pass` | The same outcome as before |
| Every criterion of a listed spec is `pass` with evidence | That spec complete; other listed specs still named |
| The list is empty or selects nothing | Invalid, never a clean result |
| A later `fail` line for a criterion recorded as `pass` | Invalid, naming it |

> When Constraints conflict with any other instruction, Constraints win.
