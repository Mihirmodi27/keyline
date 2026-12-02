import { test } from "node:test";
import assert from "node:assert/strict";
import { check } from "../plugins/keyline/skills/keyline/scripts/check.mjs";
import { byRule, designMd, project } from "./helpers.mjs";

const motion = (rows) => `| Role | Value |\n|---|---|\n${rows.map(([r, v]) => `| \`duration.${r}\` | ${v} |`).join("\n")}\n`;

test("a page transition is capped at the overlay tier, not ranked above it", () => {
  const ok = check({ root: project({ "DESIGN.md": designMd({ sections: { Motion: motion([["state", "150ms"], ["overlay", "300ms"], ["route", "250ms"]]) } }), "src/a.css": ".a{color:red}\n" }) });
  assert.deepEqual(byRule(ok, "motion/duration-ladder"), [], "a route shorter than overlay is right");
  const slow = check({ root: project({ "DESIGN.md": designMd({ sections: { Motion: motion([["state", "150ms"], ["overlay", "300ms"], ["route", "400ms"]]) } }), "src/a.css": ".a{color:red}\n" }) });
  assert.match(byRule(slow, "motion/duration-ladder")[0]?.message ?? "", /longer than `duration.overlay`.*motion\.never-waits/);
});

test("Continue between steps isn't a vague label", () => {
  const r = check({ root: project({ "DESIGN.md": designMd(), "src/Step.tsx": "export const S = () => <><button>Continue</button><button>OK</button></>;\n" }) });
  assert.deepEqual(byRule(r, "patterns/vague-label").map((f) => f.message.match(/"([^"]+)"/)[1]), ["OK"]);
});

test("product runs two weights unless DESIGN.md records a third", () => {
  const css = ".a{font-weight:400}.b{font-weight:500}.c{font-weight:600}\n";
  assert.equal(byRule(check({ root: project({ "DESIGN.md": designMd(), "src/a.css": css }) }), "type/weights").length, 1);
  const recorded = designMd({ sections: { Type: "| Role | Weight |\n|---|---|\n| `type.body` | 400 |\n| `type.label` | 500 |\n| `type.heading` | 600 |" } });
  assert.equal(byRule(check({ root: project({ "DESIGN.md": recorded, "src/a.css": css }) }), "type/weights").length, 0);
});

test("paths DESIGN.md says aren't the product are left out of the detector", () => {
  const files = { "src/a.css": ".a{transition:all 200ms}\n", "docs/source/flow.css": ".b{transition:all 200ms}\n" };
  const all = check({ root: project({ "DESIGN.md": designMd(), ...files }) });
  assert.ok(all.findings.some((f) => f.file.startsWith("docs/")));
  const some = check({ root: project({ "DESIGN.md": designMd({ profile: { "Not the product": "`docs/source`" } }), ...files }) });
  assert.ok(!some.findings.some((f) => f.file.startsWith("docs/")));
  assert.ok(some.findings.some((f) => f.file === "src/a.css"));
});
