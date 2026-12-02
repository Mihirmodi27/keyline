import { strict as assert } from "node:assert";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { run } from "../audit.mjs";
import { browserOrSkip } from "./helpers.mjs";

/**
 * Each part of this page was raised by an earlier audit although nothing was wrong with it:
 * the dismissals a real product's report had to make by hand. None of them is a finding now.
 */
test("the audit leaves alone what a real product's report had to dismiss by hand", { timeout: 120000 }, async (t) => {
  const browser = await browserOrSkip(t);
  if (!browser) return;
  await browser.close();
  const site = mkdtempSync(join(tmpdir(), "keyline-noise-"));
  writeFileSync(join(site, "DESIGN.md"), "## Profile\n\n| | |\n|---|---|\n| Preset | `product` |\n");
  const blurb = "A short description that runs a little over two hundred and forty characters, so it counts as running text, but sets on two lines in a wide panel, which is a blurb and not a long measure; nobody reads it the way they read an article, line after line.";
  writeFileSync(
    join(site, "index.html"),
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Noise</title>
<style>.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.name{display:block;width:80px;overflow:hidden;white-space:nowrap;-webkit-mask-image:linear-gradient(90deg,#000 70%,transparent);mask-image:linear-gradient(90deg,#000 70%,transparent)}
.wide{width:1200px;max-width:none;font-size:14px}
.glassy{backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}</style></head>
<body><header><nav aria-label="Breadcrumb">Clients / Fernhill</nav></header>
<main><h1 class="sr">Fernhill</h1>
<span class="name" title="Fernhill Supply International">Fernhill Supply International</span>
<p class="wide">${blurb}</p>
<blockquote>We couldn't export our own records from the old tool.</blockquote>
<p>Licences in New Mexico renew in May.</p><button type="button">Remove New Mexico</button>
<button type="button" aria-haspopup="menu" aria-expanded="false">More</button>
${Array.from({ length: 6 }, (_, i) => `<button class="glassy" type="button">Action ${i + 1}</button>`).join("")}
</main></body></html>`,
  );
  const out = mkdtempSync(join(tmpdir(), "keyline-noise-out-"));
  await run(["--serve", site, "--quick", "--no-check", "--out", out]);
  const { findings } = JSON.parse(readFileSync(join(out, "findings.json"), "utf8"));
  const raised = (rule, re = /./) => findings.filter((f) => f.rule === rule && re.test(`${f.title} ${f.evidence ?? ""}`));
  assert.deepEqual(raised("a11y/headings"), [], "an h1 kept for screen readers names the page");
  assert.deepEqual(raised("layout/clipped-text"), [], "a fade says there's more, as an ellipsis does");
  assert.deepEqual(raised("type/long-measure"), [], "two lines in a wide panel aren't running text");
  assert.deepEqual(raised("copy/we"), [], "a quotation isn't the product's voice");
  assert.deepEqual(raised("copy/title-case", /New Mexico/), [], "a name the page prints mid-sentence isn't Title Case");
  assert.deepEqual(raised("copy/vague-label", /More/), [], "More on a menu trigger says what it opens");
  assert.deepEqual(raised("slop/glass-everywhere"), [], "frosted buttons are a primary finish, not glass everywhere");
});
