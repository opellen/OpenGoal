import { describe, it, expect } from "vitest";
import { resolveTemplates, renderFile, type OpenGoalConfig } from "../src/templates.js";
import { PLATFORM_IDS } from "../src/platforms/index.js";

const base: OpenGoalConfig = {
  tools: ["claude"],
  subagent: true,
  root: "/tmp/test",
  docsDir: "docs",
  codebaseDir: ".",
  prefix: "opgl",
};

const REMOVED = [
  "goal land", "--worktree", ".opengoal/", "Worktree Detection", "Tier 0",
  "merge-ready", "cleanup-pending", "Parking commit", "EnterWorktree",
];

const KEPT = ["### init (active goal present)"];

function rendered(config: OpenGoalConfig): { dst: string; out: string }[] {
  return resolveTemplates(config)
    .filter((entry) => !entry.generated)
    .map((entry) => ({ dst: entry.dst, out: renderFile(entry, config) }));
}

describe.each([true, false])("render integrity (subagent=%s)", (subagent) => {
  const config = { ...base, subagent };
  it.each(rendered(config))("$dst", ({ out }) => {
    const leftovers = (out.match(/\$[A-Z]\w*/g) ?? []).filter((t) => t !== "$ARGUMENTS");
    expect(leftovers).toEqual([]);
    expect(out).not.toContain("<!-- @if");
    expect(out).not.toContain("@else");
    expect(out).not.toContain("@endif");
  });
});

describe.each(PLATFORM_IDS)("removed surface (%s)", (tool) => {
  it.each(rendered({ ...base, tools: [tool] }))("$dst", ({ out }) => {
    for (const s of REMOVED) expect(out).not.toContain(s);
  });
});

describe("kept surface", () => {
  const goalEntry = resolveTemplates(base).find((e) => e.src === "commands/goal.md")!;
  const goal = renderFile(goalEntry, base);
  it.each(KEPT)("contains %j", (s) => {
    expect(goal).toContain(s);
  });
});
