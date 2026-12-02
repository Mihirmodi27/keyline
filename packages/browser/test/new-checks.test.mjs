import { strict as assert } from "node:assert";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { run } from "../audit.mjs";
import { browserOrSkip } from "./helpers.mjs";

/**
 * The six trial checks (audit.mjs's TRIAL): one page plants a true case of each, a second
 * draws each correctly, with the near-misses the checks were tightened against.
 */
const RULES = ["layout/row-mismatch", "type/mark-over-label", "type/rank-inverted", "color/error-not-danger", "layout/pill-padding", "patterns/empty-no-glyph"];

const page = (title, style, body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title>
<style>body{font:14px/20px system-ui,sans-serif;color:#1a1a1a;background:#fff;margin:24px}
.row{display:flex;align-items:center;gap:8px;margin:16px 0}
.field{height:36px;box-sizing:border-box;border:1px solid #8a8a8a;border-radius:8px;padding:0 10px;font:inherit;background:#fff}
.btn{height:36px;box-sizing:border-box;border:1px solid #8a8a8a;border-radius:8px;padding:0 14px;font:inherit;background:#f2f2f2;color:#1a1a1a}
.line{display:flex;align-items:center;gap:6px;margin:12px 0}
.line span{font-size:14px;line-height:20px}
${style}</style></head><body><main>${body}</main></body></html>`;

const bad = page(
  "Bad",
  `h1{font-size:24px;line-height:32px}h2{font-size:30px;line-height:36px}
.tall{height:44px}.sharp{border-radius:2px}
.count{display:inline-flex;align-items:center;height:28px;padding:0 8px;border-radius:14px;background:#e8e8e8;font-size:13px}
.ink{border:1px solid #8a8a8a}.msg{color:#444}
.tag{display:inline-block;padding:8px 8px;line-height:16px;border-radius:999px;background:#e8e8e8}`,
  `<h1>Projects</h1>
<h2>Everything in one place</h2>
<div class="row"><input class="field tall" aria-label="Search projects"><button class="btn" type="button">Search</button></div>
<div class="row"><select class="field sharp" aria-label="Sort"><option>Newest</option></select><button class="btn" type="button">Apply</button></div>
<p class="line"><span>Inbox</span><span class="count">12</span></p>
<p class="line"><svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32"/></svg><span>Reports</span></p>
<label for="email">Email</label><input id="email" class="field ink" aria-invalid="true" aria-describedby="email-err" value="ada@">
<p id="email-err" class="msg">Enter a whole email address, like ada@example.com.</p>
<p><span class="tag">Beta</span></p>
<section><p>No projects yet</p><button class="btn" type="button">New project</button></section>`,
);

const good = page(
  "Good",
  `h1{font-size:32px;line-height:40px}h2{font-size:20px;line-height:28px}
.figure{font-size:28px;line-height:34px}
.frame{display:flex;align-items:center;gap:6px;height:36px;box-sizing:border-box;border:1px solid #8a8a8a;border-radius:8px;padding:0 6px 0 10px;background:#fff}
.frame input{border:0;outline:0;font:inherit;width:160px;background:transparent}
.frame .clear{width:24px;height:24px;border:0;border-radius:6px;background:#eee;padding:0}
.composer{height:96px;box-sizing:border-box;border:1px solid #8a8a8a;border-radius:8px;padding:10px;font:inherit}
.count{display:inline-flex;align-items:center;justify-content:center;height:18px;min-width:18px;padding:0 5px;box-sizing:border-box;border-radius:9px;background:#e8e8e8;font-size:12px}
.err{border:1px solid #d92d20}.hint{color:#555}.msg{color:#b42318}
.tag{display:inline-flex;align-items:center;gap:4px;padding:4px 10px;line-height:16px;border-radius:999px;background:#e8e8e8}
.tag.icon{padding:4px 10px 4px 6px}
.track{display:inline-flex;height:28px;padding:2px;border-radius:999px;background:#eee;box-sizing:border-box}
.track button{border:0;background:transparent;border-radius:999px;padding:0 10px;font:inherit}
.empty{display:flex;flex-direction:column;align-items:center;gap:12px}
.joined{display:flex}.joined .field{border-radius:8px 0 0 8px}.joined .btn{border-radius:0 8px 8px 0;margin-left:-1px}
.switch{width:36px;height:20px;border:0;border-radius:10px;background:#1a7f37;padding:0}
.card{border:1px solid #e5e5e5;border-radius:12px;box-shadow:0 1px 3px rgba(0,0,0,.08);padding:16px;margin:16px 0}`,
  `<h1>Projects</h1>
<h2>Everything in one place</h2>
<p class="figure">1,284</p>
<div class="row"><input class="field" aria-label="Search projects"><button class="btn" type="button">Search</button></div>
<div class="row"><input type="checkbox" id="arch" aria-label="Include archived"><button class="btn" type="button">Apply</button></div>
<div class="row"><div class="frame"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6"/></svg><input aria-label="Filter"><button class="clear" type="button" aria-label="Clear filter">×</button></div><button class="btn" type="button">Filter</button></div>
<div class="row"><div class="joined"><input class="field" aria-label="Invite link" value="https://example.com/i/abc"><button class="btn" type="button">Copy</button></div></div>
<div class="row"><button class="switch" type="button" role="switch" aria-checked="true" aria-label="Email me"></button><button class="btn" type="button">Save</button></div>
<div class="card"><div role="radiogroup" aria-label="Plan" aria-invalid="true" aria-describedby="plan-err"><label><input type="radio" name="plan"> Team</label> <label><input type="radio" name="plan"> Business</label></div><p id="plan-err" class="msg">Choose a plan to continue.</p></div>
<div class="row"><textarea class="composer" aria-label="Message"></textarea><button class="btn" type="button">Send</button></div>
<p class="line"><span>Inbox</span><span class="count">3</span></p>
<p class="line"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><rect width="16" height="16"/></svg><span>Reports</span></p>
<label for="email">Email</label><input id="email" class="field err" aria-invalid="true" aria-describedby="email-hint email-err" value="ada@">
<p id="email-hint" class="hint">We send receipts here.</p><p id="email-err" class="msg">Enter a whole email address, like ada@example.com.</p>
<p><span class="tag">Beta</span> <span class="tag icon"><svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true"><circle cx="4" cy="4" r="4"/></svg>Live</span></p>
<div class="track" role="radiogroup" aria-label="View"><button type="button" role="radio" aria-checked="true">List</button><button type="button" role="radio" aria-checked="false">Board</button></div>
<section class="empty"><div class="tile"><svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="8"/></svg></div><div class="copy"><p>No projects yet</p><p>Projects you create appear here.</p></div><button class="btn" type="button">New project</button></section>`,
);

/** A product screen whose title is chrome in its header bar: the first h2 in the content labels a figure larger than itself. */
const chromeTitle = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Overview</title>
<style>body{font:14px/20px system-ui,sans-serif;color:#1a1a1a;background:#fff;margin:0}header{padding:12px 24px;border-bottom:1px solid #ddd}
header h1{font-size:13px;font-weight:500;margin:0}main{padding:24px}.label{font-size:12px;margin:0}.figure{font-size:24px;line-height:30px;margin:4px 0 16px}h2.card{font-size:16px}</style></head>
<body><header><h1>Overview</h1></header><main><section><h2 class="label">Visitors</h2><p class="figure">43,264</p></section>
<section><h2 class="label">Sign-ups</h2><p class="figure">1,152</p></section><section><h2 class="card">Daily visitors</h2><p>Up on last week.</p></section></main></body></html>`;

async function audit(html) {
  const site = mkdtempSync(join(tmpdir(), "keyline-new-checks-"));
  writeFileSync(join(site, "DESIGN.md"), "## Profile\n\n| | |\n|---|---|\n| Preset | `product` |\n");
  writeFileSync(join(site, "index.html"), html);
  const out = mkdtempSync(join(tmpdir(), "keyline-new-checks-out-"));
  await run(["--serve", site, "--quick", "--no-check", "--out", out]);
  const { findings } = JSON.parse(readFileSync(join(out, "findings.json"), "utf8"));
  return Object.fromEntries(RULES.map((rule) => [rule, findings.filter((f) => f.rule === rule)]));
}

test("the trial checks each find the case planted for them, as notes citing their law", { timeout: 120000 }, async (t) => {
  const browser = await browserOrSkip(t);
  if (!browser) return;
  await browser.close();
  const found = await audit(bad);
  for (const rule of RULES) {
    assert.ok(found[rule].length >= 1, `${rule} found nothing`);
    for (const f of found[rule]) {
      assert.equal(f.severity, "info");
      assert.ok(f.law, `${rule} cites no law`);
    }
  }
  const rows = found["layout/row-mismatch"];
  assert.ok(rows.some((f) => /heights 44px, 36px/.test(f.evidence)), "a field taller than its button");
  assert.ok(rows.some((f) => /radii 2px, 8px/.test(f.evidence) && f.law === "layout.one-corner-character"), "a sharp select beside a rounded button");
  assert.ok(found["type/mark-over-label"].some((f) => /count 28px, line 20px/.test(f.evidence)), "a count pill taller than its label's line");
  assert.ok(found["type/mark-over-label"].some((f) => /icon 32px, line 20px/.test(f.evidence)), "an icon taller than its label's line");
  assert.match(found["type/rank-inverted"][0].evidence, /30px over a 24px top heading/);
  assert.match(found["color/error-not-danger"][0].detail, /its edge and its message/);
  assert.match(found["layout/pill-padding"][0].evidence, /padding 8px 8px/);
  assert.match(found["patterns/empty-no-glyph"][0].evidence, /No projects yet/);
});

test("the trial checks leave the correct version of each alone", { timeout: 120000 }, async (t) => {
  const browser = await browserOrSkip(t);
  if (!browser) return;
  await browser.close();
  const found = await audit(good);
  for (const rule of RULES) assert.deepEqual(found[rule].map((f) => `${f.selector}: ${f.evidence}`), [], `${rule} raised on the good page`);
});

test("a figure under a title kept in the header bar is judged against no h2 label", { timeout: 120000 }, async (t) => {
  const browser = await browserOrSkip(t);
  if (!browser) return;
  await browser.close();
  const found = await audit(chromeTitle);
  assert.deepEqual(found["type/rank-inverted"], []);
});
