---
name: opengoal-spec
description: Product spec records of a project. Use only where a specs guide exists (`specs/README.md` under the docs folder) — to reflect a change in the specs, and when starting, verifying or closing a goal.
license: MIT
metadata:
  version: "1.0"
  generatedBy: $OpenGoalVersion
---

# opengoal-spec

## Constraints

- First read `$DocsDir/specs/README.md`, the project guide, unless its text is visible — it holds this project's ID form, headings, language, milestone notation, verification methods, evidence location, checker command and where the original needs are recorded.
- (the guide is absent, `/$CommandPrefix:spec init` is not running) => say so, suggest `/$CommandPrefix:spec init`, and change nothing.
- An ID is permanent and never reused. A criterion number is never renumbered or reused.
- `done` needs `pass` with evidence for every criterion of the current rev. Evidence for another rev does not count.
- An entry leaves a goal's `## Specs` list only as a struck line with its reason.
- This skill does not decide who verifies or how agents are arranged.

> When Constraints conflict with any other instruction, Constraints win.

## Record

One spec is one independently verifiable behavior: an ID, a `rev`, a status, and acceptance criteria (`AC-01`), each with one check.

| Status | Meaning |
|---|---|
| `draft` | Candidate, not promised |
| `plan` | Promised. Partial work stays here |
| `implemented` | The whole behavior exists; verification is open, or a failure reopened it |
| `done` | Every criterion of this rev passed |
| `retired` | Kept, with its reason and replacement |

A check result is `not-run`, `pass`, `fail` or `blocked` (with a reason). `pass` and `fail` name an evidence file in the repository that holds the line `ID@rev/AC-nn result method build observation`. The last such line for a criterion must agree with its recorded result.

## Reflect a change

1. Find the related specs by ID, area and feature name. Read only those.
2. Classify the change:
   - (a new independent behavior) => new ID
   - (a changed promise, or a criterion added or removed) => raise `rev`
   - (a bug fix, a typo, a schedule move, new evidence) => keep `rev`
3. On a raised `rev`: keep the earlier text and results reachable, set every check to `not-run`, return the status to `plan`, add a history entry with the reason.
4. On a raised `rev`, in each goal that names the spec (`$DocsDir/GOAL.md`, `$DocsDir/suspended/*/GOAL.md`, and the same two under each `$DocsDir/parallel/*/`): strike the old entry with the reason and add the new one. An archived goal stays as it is.
5. Run the checker.
   - (no checker) => say so, and say what was checked by reading.

## Complete and reopen

- (the `done` Constraint is met) => set `done`. No approval step.
- (a `done` promise is found broken) => keep `rev`, set `implemented`, record the `fail` with its evidence, keep the earlier pass line.

## Goals

A goal that covers specs names them in GOAL.md, each as `ID@rev` or `ID@rev/AC-nn`:

```markdown
## Specs
Before verifying or closing this goal, load the `opengoal-spec` skill unless its own text is visible, and say so in one line.
Since: <the commit checked out when the goal started>
- APP-0012@2
- APP-0017@1/AC-02
- ~~APP-0020@1~~ moved to the next goal: <reason>
```

Closing, before the goal is archived:

1. For each entry: its status and every criterion that is not `pass`, from the checker or by reading.
2. Scope events on the listed specs since `Since:`, from `git diff`: deleted; `draft` or `retired`; another milestone; `rev` changed; criterion text changed under the same rev.
   - (no Git, or `Since:` does not resolve) => write that scope events were not computed.
3. Walk the original need the goal served, as the guide records it, and name behavior that no spec covers.
4. Write the result as one line under the list, and give the same line in the final message: `Closed <date>: <n> of <m> specs complete; open: <each ID@rev/AC-nn (result), or none>; scope events: <each, or none>; walked <source>; gaps: <each, or none>`.

Verifying a goal runs steps 1 to 3 and reports them; it writes no line.

> When Constraints conflict with any other instruction, Constraints win.
