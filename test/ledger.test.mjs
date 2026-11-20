import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { DOMAINS, blank, items, merge, verify } from "../plugins/keyline/skills/keyline/scripts/ledger.mjs";

const SKILL = fileURLToPath(new URL("../plugins/keyline/skills/keyline/", import.meta.url));
const LEDGER = join(SKILL, "scripts", "ledger.mjs");

/** Answer every rule "holds", each on its own pointer, as an honest pass would. */
const answered = (ledger) => ({
  ...ledger,
  items: ledger.items.map((it, i) => ({ ...it, verdict: "holds", seen: `src/App.tsx:${i + 1}` })),
});

test("a ledger lists every numbered law in the guide, so none can be skipped silently", () => {
  for (const domain of DOMAINS) {
    const guide = readFileSync(join(SKILL, "domains", domain, "guide.md"), "utf8");
    const laws = guide.split("\n").filter((l) => /^### \d+\. /.test(l)).length;
    const listed = items(domain).filter((it) => it.id.startsWith(`${domain}/law-`)).length;
    assert.ok(laws > 0, `${domain} has laws`);
    assert.equal(listed, laws, `${domain}: every law is in the ledger`);
    assert.ok(items(domain).some((it) => it.id.startsWith(`${domain}/dial-`)), `${domain}: dial rows are rules too`);
  }
});

test("glass recipes join only under preset glass, and the pass steps only when fixing", () => {
  assert.ok(!items("motion").some((it) => it.id.startsWith("glass-")));
  assert.ok(items("motion", { preset: "glass" }).some((it) => it.id === "glass-motion/rule-1"));
  assert.ok(!items("patterns", { preset: "glass" }).some((it) => it.id.startsWith("glass-")), "there is no glass/patterns");

  const fix = items("type", { kind: "fix" }).map((it) => it.id);
  assert.ok(fix.includes("pass/step-8") && fix.includes("pass/limit-3"), "refine.md's steps and limits");
  assert.ok(!items("type", { kind: "audit" }).some((it) => it.id.startsWith("pass/")), "an audit changes nothing");
});

test("a blank ledger fails on every rule, and an answered one passes", () => {
  const empty = blank("color");
  assert.equal(verify(empty).problems.length, empty.items.length);
  assert.deepEqual(verify(answered(empty)).problems, []);
});

test("every verdict has to point at something", () => {
  const base = answered(blank("color", { kind: "fix" }));
  const one = (patch, kind = "fix") => {
    const ledger = { ...base, kind, items: base.items.map((it, i) => (i === 0 ? { ...it, ...patch } : it)) };
    return verify(ledger).problems;
  };
  assert.match(one({ seen: "" }).join(), /needs seen/);
  assert.match(one({ verdict: "broken", evidence: "" }).join(), /needs evidence/);
  assert.match(one({ verdict: "broken", evidence: "3.1:1" }).join(), /why it was left/);
  assert.deepEqual(one({ verdict: "broken", evidence: "3.1:1", why: "needs the brand colour moved" }), []);
  assert.match(one({ verdict: "n/a", why: "" }).join(), /n\/a needs why/);
  assert.match(one({ verdict: "skipped" }).join(), /isn't a verdict/);

  const audit = answered(blank("color", { kind: "audit" }));
  audit.items[0] = { ...audit.items[0], verdict: "fixed", evidence: "4.6:1" };
  assert.match(verify(audit).problems.join(), /an audit fixes nothing/);
});

test("one pointer stamped on many rules is flagged, not passed quietly", () => {
  const ledger = blank("layout");
  ledger.items = ledger.items.map((it) => ({ ...it, verdict: "holds", seen: "looked at the page" }));
  const result = verify(ledger);
  assert.deepEqual(result.problems, []);
  assert.match(result.warnings.join(), /same pointer/);
});

test("a rule the guides no longer hold sends the pass back for a new ledger", () => {
  const ledger = answered(blank("depth"));
  ledger.items.push({ id: "depth/law-99", title: "gone", verdict: "holds", seen: "x.css:1" });
  assert.match(verify(ledger).problems.join(), /isn't in the guides any more/);
});

test("check fails until complete, and merge adds each audit finding once", () => {
  const root = mkdtempSync(join(tmpdir(), "keyline-ledger-"));
  try {
    const made = spawnSync(process.execPath, [LEDGER, "new", "type", "--kind", "audit", "--root", root], { encoding: "utf8" });
    assert.equal(made.status, 0, made.stderr);
    const file = join(root, "keyline-report", "passes", "audit", "type.json");
    assert.equal(spawnSync(process.execPath, [LEDGER, "check", file]).status, 1);

    const done = answered(JSON.parse(readFileSync(file, "utf8")));
    done.findings = [{ rule: "type/hierarchy", title: "Card titles outrank the page heading", page: "/" }];
    writeFileSync(file, JSON.stringify(done));
    const checked = spawnSync(process.execPath, [LEDGER, "check", file], { encoding: "utf8" });
    assert.equal(checked.status, 0, checked.stdout);
    assert.match(checked.stdout, /complete/);

    // A code-alone audit has no findings.json yet: merge starts one.
    const report = join(root, "keyline-report");
    assert.equal(merge(report).added, 1);
    assert.equal(merge(report).added, 0, "a second merge adds nothing");

    // An unfinished ledger left in the folder is skipped, not merged.
    const half = blank("color", { kind: "audit" });
    half.findings = [{ rule: "color/contrast", title: "Faint timestamps", page: "/" }];
    writeFileSync(join(report, "passes", "audit", "color.json"), JSON.stringify(half));
    const again = merge(report);
    assert.equal(again.added, 0);
    assert.equal(again.skipped.length, 1);
    const [f] = JSON.parse(readFileSync(join(report, "findings.json"), "utf8")).findings;
    assert.equal(f.domain, "type");
    assert.equal(f.status, "open");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("a target in one of DESIGN.md's areas gets that area's preset", () => {
  const root = mkdtempSync(join(tmpdir(), "keyline-ledger-area-"));
  try {
    writeFileSync(
      join(root, "DESIGN.md"),
      ["# Design", "", "## Profile", "", "| | |", "|---|---|", "| Preset | `product` |", "| Areas | `src/site/**` → `glass` |", ""].join("\n")
    );
    const make = (target) => {
      const out = join(root, `${target.replace(/\W/g, "_")}.json`);
      const r = spawnSync(process.execPath, [LEDGER, "new", "motion", "--root", root, "--target", target, "--out", out], { encoding: "utf8" });
      assert.equal(r.status, 0, r.stderr);
      return JSON.parse(readFileSync(out, "utf8"));
    };
    assert.equal(make("src/site/Hero.tsx").preset, "glass");
    assert.ok(make("src/site/Hero.tsx").items.some((it) => it.id.startsWith("glass-motion/")));
    assert.equal(make("src/app/Table.tsx").preset, "product");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
