import { strict as assert } from "node:assert";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { serve } from "../browse/serve.mjs";
import { smoke } from "../smoke.mjs";
import { settings } from "../smoke/config.mjs";
import { layoutChanges, markChanges } from "../smoke/hover.mjs";
import { browserOrSkip } from "./helpers.mjs";

/* ── Without a browser ──────────────────────────────────────────────────── */

test("hover is a check --only and --skip know", () => {
  assert.deepEqual([...settings({ only: "hover" }, {}).checks], ["hover"]);
  assert.equal(settings({ skip: "hover" }, {}).checks.has("hover"), false);
  assert.equal(settings({}, {}).checks.has("hover"), true);
});

test("layout changes: a pixel is noise, more is a move; a sibling out of flow doesn't count", () => {
  const reading = (over = {}) => ({ w: 300, h: 100, texts: [{ key: "0-0", words: "Plan", flow: true, x: 16, y: 16, w: 80, h: 20 }], sibs: [{ key: "0-1", role: "the item after it", words: "Next", flow: true, x: 0, y: 120, w: 300, h: 100 }], ...over });
  assert.deepEqual(layoutChanges(reading(), reading({ w: 301 })), []);
  const grown = layoutChanges(reading(), reading({ h: 116, texts: [{ key: "0-0", words: "Plan", flow: true, x: 24, y: 24, w: 80, h: 20 }], sibs: [{ key: "0-1", role: "the item after it", words: "Next", flow: true, x: 0, y: 136, w: 300, h: 100 }] }));
  assert.equal(grown.length, 3);
  assert.equal(grown[0].size, 16);
  assert.match(grown.map((g) => g.what).join("; "), /the item after it \(“Next”\) moved 16px down/);
  // A tooltip that appears, absolutely placed, isn't a shift.
  assert.deepEqual(layoutChanges(reading({ sibs: [{ key: "0-1", flow: false, x: 0, y: 0, w: 0, h: 0 }] }), reading()), []);
});

test("a mark is what sets the current item apart; only a change to that is reported", () => {
  const rest = { cur: { "background-color": "rgb(230, 240, 255)", "font-weight": "400", "box-shadow": "none" }, other: { "background-color": "rgba(0, 0, 0, 0)", "font-weight": "400", "box-shadow": "none" } };
  assert.deepEqual(markChanges(rest, { cur: { ...rest.cur, "box-shadow": "0 0 1px red" } }), [], "the shadow was never part of the mark");
  assert.deepEqual(markChanges(rest, { cur: { ...rest.cur, "background-color": "rgba(0, 0, 0, 0)" } }), ["background-color rgb(230, 240, 255) → rgba(0, 0, 0, 0)"]);
});

/* ── In a browser ───────────────────────────────────────────────────────── */

const PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Hover</title><style>
body { font: 16px/1.5 system-ui, sans-serif; margin: 0; padding: 24px; }
nav ul { display: flex; gap: 8px; list-style: none; margin: 0 0 24px; padding: 0; }
nav a { display: block; padding: 6px 12px; border-radius: 8px; color: #222; text-decoration: none; transition: background-color 150ms ease; }
nav a:hover { background: #eef1f5; }
nav a[aria-current="page"] { background: #dbe8ff; }
/* The bad nav: hovering any item takes the current item's tint. */
#bad:hover a[aria-current="page"]:not(:hover) { background: transparent; }
.cards { display: flex; gap: 16px; align-items: flex-start; }
.card { width: 240px; padding: 16px; border: 1px solid #ccd; border-radius: 12px; background: #fff; cursor: pointer; }
#grow:hover { padding: 28px; }
/* A lift is a transform: it moves nothing else, even with the card becoming its text's offsetParent. */
#lift { border-width: 3px; transition: transform 200ms; }
#lift:hover { transform: translateY(-3px) scale(1.02); }
table { border-collapse: collapse; margin-top: 24px; }
td { padding: 8px 16px; }
tbody tr { transition: background-color 120ms; }
tbody tr:hover { background: #f3f5f8; }
</style></head><body>
<nav id="bad" aria-label="Sections"><ul>
  <li><a href="/" aria-current="page">Overview</a></li><li><a href="#reports">Reports</a></li><li><a href="#people">People</a></li>
</ul></nav>
<nav id="good" aria-label="Account"><ul>
  <li><a href="/" aria-current="page">Profile</a></li><li><a href="#billing">Billing</a></li><li><a href="#keys">Keys</a></li>
</ul></nav>
<main><h1>Projects</h1>
<div class="cards">
  <div class="card" id="grow"><h2>Atlas</h2><p>Maps every route the team ships.</p></div>
  <div class="card" id="still"><h2>Beacon</h2><p>Signals when a build goes red.</p></div>
  <div class="card" id="lift"><h2>Compass</h2><p>Points each request at its owner.</p></div>
</div>
<table><tbody>
  <tr id="row1"><td>Atlas</td><td>Live</td></tr><tr id="row2"><td>Beacon</td><td>Paused</td></tr>
</tbody></table>
</main></body></html>`;

test("hover: the card that grows and the nav whose current item gives up its tint, and nothing else", { timeout: 120000 }, async (t) => {
  const browser = await browserOrSkip(t);
  if (!browser) return;
  const site = mkdtempSync(join(tmpdir(), "keyline-hover-"));
  writeFileSync(join(site, "index.html"), PAGE);
  const s = await serve(site);
  try {
    const run = await smoke({ base: s.url, root: site, out: mkdtempSync(join(tmpdir(), "keyline-hover-out-")), browser, opts: { only: "hover", routes: "/" }, log: () => {} });
    assert.deepEqual(run.checks, ["hover"]);
    const found = run.findings.map((f) => `${f.rule} ${f.selector}: ${f.evidence}`);
    assert.equal(run.findings.length, 2, found.join("\n"));

    const shift = run.findings.find((f) => f.rule === "layout/hover-shift");
    assert.equal(shift?.selector, "#grow", found.join("\n"));
    assert.equal(shift.law, "motion.hover-keeps-layout");
    assert.equal(shift.severity, "info");
    assert.match(shift.evidence, /24px taller/);

    const follows = run.findings.find((f) => f.rule === "color/current-follows-pointer");
    assert.match(follows?.selector ?? "", /^nav:nth-of-type\(1\) > /, found.join("\n"));
    assert.equal(follows.law, "color.one-current-item");
    assert.match(follows.evidence, /^hovering “Reports”: background-color rgb\(219, 232, 255\) → rgba\(0, 0, 0, 0\)/);
    assert.match(follows.steps[0], /^Open \//);
    assert.ok(run.stats.hovered > 0);
    assert.match(run.summary, /hovered \d+ items/);
  } finally {
    await browser.close();
    await s.close();
  }
});
