import { strict as assert } from "node:assert";
import { cpSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { addSmoke, draftScores, run } from "../audit.mjs";
import { newRun } from "../browse/findings.mjs";
import { designScore, draftScore, scoreCaps } from "../browse/score.mjs";
import { browserOrSkip } from "./helpers.mjs";

const SITE = fileURLToPath(new URL("./fixtures/smoke-site/", import.meta.url));

test("addSmoke runs the smoke test on the audit's pages and adds its findings, owned by the owner's call", async () => {
  const audit = newRun({ kind: "audit", base: "http://localhost:4321" });
  audit.pages = [{ route: "/", shots: {} }, { route: "/about", shots: {} }];
  let asked = null;
  const smokeRun = async (args) => {
    asked = args;
    assert.ok(existsSync(args.out), "the smoke test writes its shots to a scratch folder");
    return {
      checks: ["links", "clicks"],
      stats: { clicks: 4, links: 2, forms: 0, tabbed: 0, shiftChecked: 0 },
      skipped: [],
      blocked: [],
      testHost: true,
      summary: "Walked 2 pages; found 1 dead click.",
      findings: [
        { id: "f1", kind: "smoke", rule: "flow/dead-click", domain: "flow", severity: "error", title: "Export does nothing", page: "/", steps: ["Open /", "Click Export", "Nothing changes"] },
        { id: "f2", kind: "smoke", rule: "flow/broken-link", domain: "flow", severity: "error", title: "A link to /missing", page: "/", owner: "app" },
      ],
    };
  };
  await addSmoke(audit, { base: audit.base, root: SITE, config: { path: null }, smokeRun });

  assert.deepEqual(asked.opts, { routes: "/,/about", limit: "2" }, "the same pages, and no more");
  assert.equal(asked.base, "http://localhost:4321");
  assert.ok(!existsSync(asked.out), "and the scratch folder is gone after");
  const dead = audit.findings.find((f) => f.rule === "flow/dead-click");
  assert.equal(dead.owner, "call");
  assert.equal(dead.kind, "smoke");
  assert.deepEqual(dead.steps, ["Open /", "Click Export", "Nothing changes"]);
  assert.equal(audit.findings.find((f) => f.rule === "flow/broken-link").owner, "app", "a finding's own owner is kept");
  assert.equal(audit.smoke.summary, "Walked 2 pages; found 1 dead click.");
  assert.equal(audit.smoke.testHost, true);

  // The caps take them in: the ship score is held, the design score and the domain drafts aren't.
  const scores = draftScores(audit.findings);
  assert.equal(scores.patterns, 4, "a dead click doesn't mark the patterns law down");
  assert.equal(draftScore(scores, audit.findings), 6);
  assert.equal(designScore(scores, audit.findings), 10);
});

test("a phone overflow is reported once: the audit's, which polish can lift, not the smoke test's beside it", async () => {
  const audit = newRun({ kind: "audit", base: "http://localhost:4321" });
  audit.pages = [{ route: "/", shots: {} }, { route: "/about", shots: {} }];
  const overflow = { kind: "audit", rule: "layout/horizontal-overflow", severity: "error", title: "The page scrolls sideways on a phone", page: "/", viewport: "phone", theme: "light" };
  audit.findings.push({ id: "f1", ...overflow });
  const phoneOverflow = (page) => ({ kind: "smoke", rule: "flow/phone-overflow", domain: "flow", severity: "warning", title: "The page is wider than a phone screen", page, viewport: "phone", theme: "light" });
  const smokeRun = async () => ({ checks: ["phone"], stats: {}, skipped: [], blocked: [], testHost: true, summary: "", findings: [{ id: "f1", ...phoneOverflow("/") }, { id: "f2", ...phoneOverflow("/about") }] });
  await addSmoke(audit, { base: audit.base, root: SITE, config: { path: null }, smokeRun });

  const overflows = audit.findings.filter((f) => /overflow/.test(f.rule)).map((f) => [f.rule, f.page]);
  assert.deepEqual(overflows, [
    ["layout/horizontal-overflow", "/"],
    ["flow/phone-overflow", "/about"],
  ], "the smoke test's stays where the audit has none for that page");
});

test("audit --smoke reads keyline.smoke.json first: a broken one is a usage error", async () => {
  const site = mkdtempSync(join(tmpdir(), "keyline-audit-smoke-config-"));
  writeFileSync(join(site, "index.html"), "<!doctype html><title>x</title>");
  writeFileSync(join(site, "keyline.smoke.json"), "{ nope");
  const { error } = console;
  const said = [];
  console.error = (...a) => said.push(a.join(" "));
  try {
    assert.equal(await run(["--serve", site, "--smoke", "--out", mkdtempSync(join(tmpdir(), "keyline-out-"))]), 2);
  } finally {
    console.error = error;
  }
  assert.match(said.join("\n"), /keyline audit --smoke: .*keyline\.smoke\.json isn't valid JSON/);
});

test("audit --smoke puts the smoke test's findings in the audit's report, and its caps in the scores", { timeout: 180000 }, async (t) => {
  const browser = await browserOrSkip(t);
  if (!browser) return;
  await browser.close();
  const site = mkdtempSync(join(tmpdir(), "keyline-audit-smoke-site-"));
  cpSync(SITE, site, { recursive: true });
  writeFileSync(join(site, "keyline.smoke.json"), JSON.stringify({ stuckMs: 3000, quietMs: 1200 }));
  const out = mkdtempSync(join(tmpdir(), "keyline-audit-smoke-out-"));
  const code = await run(["--serve", site, "--routes", "/", "--quick", "--no-check", "--smoke", "--out", out]);
  assert.equal(code, 1, "the broken link is an error and a fix, so the run fails");

  const report = JSON.parse(readFileSync(join(out, "findings.json"), "utf8"));
  const dead = report.findings.find((f) => f.rule === "flow/dead-click" && /#export/.test(f.selector ?? ""));
  assert.ok(dead, `the dead Export button; got ${report.findings.map((f) => f.rule).join(", ")}`);
  assert.equal(dead.owner, "call");
  assert.equal(dead.kind, "question", "nothing else on the page exports: the only place its feature lives");
  assert.ok(dead.steps?.length >= 2 && /^Open /.test(dead.steps[0]), "with the steps that reproduce it");
  assert.ok(report.pages.find((p) => p.route === "/").shots[dead.shot], "drawn on the audit's own shot");
  assert.equal(report.smoke.testHost, true, "a local server is a test host");
  assert.ok(report.smoke.checks.includes("clicks"));

  assert.ok(scoreCaps(report.scores, report.findings).some((c) => c.owner === "call" && c.max === 6), "the smoke test's fixes cap the ship score");
  assert.deepEqual(scoreCaps(report.scores, [dead]), [], "the question caps nothing");
  assert.ok(report.score <= 6);
  assert.ok(report.designScore >= report.score);
});
