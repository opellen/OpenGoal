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

const KEPT = ["### init (active goal present)", "## parallel"];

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

const command = (name: string) => `commands/${name}.md`;
const skill = (name: string) => `skills/${name}/SKILL.md`;

// Files that address goal documents through <goal-dir>, with the lines that may
// still name a fixed docs/ path (identified by a substring each).
const FIXED_PATH_ALLOWED: Record<string, string[]> = {
  [command("goal")]: [
    "beside the one at `docs/GOAL.md`",
    "(args = init, `docs/GOAL.md` has `parent:`)",
    "and `docs/GOAL.md` has `parent:`) => refuse with the same message",
    "puts it at docs/GOAL.md",
  ],
  [command("go")]: [],
  [command("design")]: [],
  [command("verify")]: [],
  [command("recap")]: [],
  [command("scout")]: [
    "and `docs/GOAL.md` and each `docs/suspended/*/GOAL.md` when `<goal-dir>` is another directory",
    "the goal at `docs/GOAL.md`, or one suspended under `docs/suspended/`",
  ],
  [skill("opengoal-flow")]: [],
  [skill("opengoal-subagent")]: [],
};

const FIXED_PATH = /docs\/(GOAL|DESIGN|PLAN|CHECKPOINT)\.md|docs\/suspended/;

describe.each([true, false])("goal directory (subagent=%s)", (subagent) => {
  const config = { ...base, subagent };
  const render = (src: string) => {
    const entry = resolveTemplates(config).find((e) => e.src === src)!;
    return renderFile(entry, config);
  };

  it.each(rendered(config))("$dst defines <goal-dir> if it uses it", ({ out }) => {
    if (!out.includes("<goal-dir>")) return;
    expect(out).toContain("`<goal-dir>` is the directory of the goal this session works");
  });

  it.each(["go", "goal", "design", "recap"].map(command))(
    "%s lists docs/parallel/ first",
    (src) => {
      expect(render(src)).toContain(
        "establishes `<goal-dir>`, list `docs/parallel/` before reading or writing a goal document",
      );
    },
  );

  it.each(Object.keys(FIXED_PATH_ALLOWED))("%s has no unlisted fixed goal path", (src) => {
    const offenders = render(src)
      .split("\n")
      .map((line, i) => ({ line, at: `${src}:${i + 1}: ${line}` }))
      .filter(({ line }) => FIXED_PATH.test(line))
      .filter(({ line }) => !FIXED_PATH_ALLOWED[src].some((s) => line.includes(s)))
      .map(({ at }) => at);
    expect(offenders).toEqual([]);
  });

  it.each(["goal", "go", "design", "verify", "recap", "scout"].map(command))(
    '%s does not say "canonical"',
    (src) => {
      expect(render(src)).not.toContain("canonical");
    },
  );

  it("goal.md dispatches init before establishing <goal-dir>", () => {
    const goal = render(command("goal"));
    const dispatch = goal.indexOf("(Subcommand Dispatch runs `init`)");
    const establish = goal.indexOf("establishes `<goal-dir>`");
    expect(dispatch).toBeGreaterThanOrEqual(0);
    expect(establish).toBeGreaterThan(dispatch);
  });

  it.each([command("roadmap"), skill("opengoal-spec")])("%s mentions docs/parallel/", (src) => {
    expect(render(src)).toContain("docs/parallel/");
  });

  it("context.md does not use <goal-dir>", () => {
    expect(render(command("context"))).not.toContain("<goal-dir>");
  });

  it("goal.md has the parallel section", () => {
    expect(render(command("goal"))).toContain("## parallel");
  });
});

describe("kept surface", () => {
  const goalEntry = resolveTemplates(base).find((e) => e.src === "commands/goal.md")!;
  const goal = renderFile(goalEntry, base);
  it.each(KEPT)("contains %j", (s) => {
    expect(goal).toContain(s);
  });
});
