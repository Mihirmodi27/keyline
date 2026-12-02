import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { matchDecisions, matchesElement, readDecisions } from "../plugins/keyline/skills/keyline/scripts/check/decisions.mjs";
import { parseScope, readDesign } from "../plugins/keyline/skills/keyline/scripts/check/design.mjs";
import { SCRIPTS, cli, designMd, project } from "./helpers.mjs";

const KEEP = join(SCRIPTS, "keep.mjs");

test("an element decision matches its tag, classes and attributes anywhere in a finding's selector path", () => {
  assert.ok(matchesElement("button.flex > span.pill.min-w-0", ".pill"));
  assert.ok(matchesElement("span.badge[data-k='1']", "span.badge"));
  assert.ok(matchesElement("td > span[data-chip]", "[data-chip]"));
  assert.ok(!matchesElement("div.pills > span", ".pill"), "a class is matched whole, not as a prefix");
  assert.ok(!matchesElement("a.badge", "span.badge"));
  assert.ok(!matchesElement("span.pill", "  "));
});

test("one element decision keeps that rule on every matching element, on every page, and nothing else", () => {
  const findings = [
    { rule: "type/tiny-text", page: "/", viewport: "desktop", theme: "light", selector: "td > span.pill" },
    { rule: "type/tiny-text", page: "/calendar", viewport: "desktop", theme: "dark", selector: "li > span.pill.ok" },
    { rule: "type/tiny-text", page: "/", viewport: "desktop", theme: "light", selector: "p.caption" },
    { rule: "layout/clipped-text", page: "/", viewport: "desktop", theme: "light", selector: "span.pill" },
  ];
  const list = [{ id: "k1", rule: "type/tiny-text", element: ".pill", where: "every page · .pill", reason: "pills at 11px", by: "a", date: "2026-12-02" }];
  const { pairs, unused } = matchDecisions(findings, list);
  assert.deepEqual(pairs.map(([, d]) => d?.id ?? null), ["k1", "k1", null, null]);
  assert.deepEqual(unused, []);
  assert.deepEqual(matchDecisions(findings.slice(2), list).unused.map((d) => d.id), ["k1"], "a decision nothing matched is reported unused");
});

test("keep --element records the decision once, in decisions.json and DESIGN.md, and never for contrast", () => {
  const root = project({ "DESIGN.md": designMd({ sections: { Decisions: "" } }) });
  const ok = cli(["--rule", "type/tiny-text", "--element", ".pill", "--reason", "Pills at 11px", "--by", "Ada", "--root", root], { script: KEEP });
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /on every \.pill, on every page/);
  const { list } = readDecisions(root);
  assert.equal(list.length, 1);
  assert.equal(list[0].element, ".pill");
  assert.ok(!list[0].key, "an element decision has no finding key");
  assert.match(readFileSync(join(root, "DESIGN.md"), "utf8"), /Kept `type\/tiny-text` at `every page · \.pill`: Pills at 11px/);
  const again = cli(["--rule", "type/tiny-text", "--element", ".pill", "--reason", "again", "--root", root], { script: KEEP });
  assert.match(again.stdout, /Already kept/);
  const contrast = cli(["--rule", "color/contrast", "--element", ".pill", "--reason", "x", "--root", root], { script: KEEP });
  assert.equal(contrast.status, 2);
  assert.match(contrast.stderr, /can't be kept/);
  const noRule = cli(["--element", ".pill", "--reason", "x", "--root", root], { script: KEEP });
  assert.equal(noRule.status, 2);
});

test("DESIGN.md's Scope says which widths are in, and a recorded floor beats the preset's", () => {
  assert.equal(parseScope("desktop only").phone, false);
  assert.equal(parseScope("Widths: desktop; phone out of scope").phone, false);
  assert.equal(parseScope("Skip phone layout").phone, false);
  assert.equal(parseScope("desktop and phone").phone, true);
  assert.equal(parseScope("").phone, null);
  const root = project({ "DESIGN.md": designMd({ profile: { Scope: "desktop only" }, sections: { Type: "| Role | Value |\n|---|---|\n| Readable floor | 10px, pills and group heads |" } }) });
  const design = readDesign(root);
  assert.equal(design.scope.phone, false);
  assert.equal(design.floor, 10);
  assert.ok(existsSync(join(root, "DESIGN.md")));
  const none = readDesign(project({ "DESIGN.md": designMd() }));
  assert.equal(none.scope.phone, null);
  assert.equal(none.floor, null);
});
