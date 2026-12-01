import { strict as assert } from "node:assert";
import { mkdtempSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { serve } from "../browse/serve.mjs";
import { SMOKE_OPTIONS, smoke } from "../smoke.mjs";
import { parseArgs } from "trykeyline/check/args";
import { BROWSE_OPTIONS } from "../browse.mjs";
import { isDestructive, isDestructivePath, isTestHost, loadConfig, policy, settings, urlMatcher } from "../smoke/config.mjs";
import { invalidValue, validValue } from "../smoke/forms.mjs";
import { follow } from "../smoke/links.mjs";
import { PAGE, expression, similarity } from "../smoke/page.mjs";
import { cls } from "../smoke/shift.mjs";
import { deadControl, workingNames } from "../smoke/clicks.mjs";
import { browserOrSkip } from "./helpers.mjs";
import { auditProbe } from "../audit/probe.mjs";
import { openPass } from "../browse/capture.mjs";
import { probeExpression } from "../probe.mjs";

const SITE = fileURLToPath(new URL("./fixtures/smoke-site/", import.meta.url));

/* ── Without a browser ──────────────────────────────────────────────────── */

test("test hosts: local names, *.localhost, *.test and configured hosts only", () => {
  for (const u of ["http://localhost:3000", "http://127.0.0.1:5173", "http://[::1]:8080", "http://app.localhost", "https://shop.test"]) assert.equal(isTestHost(u), true, u);
  for (const u of ["https://example.com", "https://localhost.example.com", "https://test.example.com", "https://staging.example.com"]) assert.equal(isTestHost(u), false, u);
  assert.equal(isTestHost("https://staging.example.com", ["staging.example.com"]), true);
});

test("destructive words are caught, ordinary ones aren't", () => {
  for (const t of ["Delete project", "Remove member", "Pay now", "Buy", "Purchase plan", "Unsubscribe", "Sign out", "Log out", "Logout"]) assert.equal(isDestructive(t), true, t);
  for (const t of ["Save", "Export CSV", "Show details", "Subscribe to updates", "Payment history", "Reset filters"]) assert.equal(isDestructive(t), false, t);
});

test("--skip clicks skips clicks, and Back with them: Back is checked on the clicks that move", () => {
  const skipped = settings({ skip: "clicks" }, {});
  assert.equal(skipped.checks.has("clicks"), false);
  assert.equal(skipped.checks.has("back"), false);
  assert.match(skipped.notes[0].why, /clicks/);
  // Asked for by name, Back brings the clicks it needs.
  assert.deepEqual([...settings({ only: "back" }, {}).checks], ["clicks", "back"]);
  assert.deepEqual([...settings({ only: "back", skip: "clicks" }, {}).checks], []);
  assert.deepEqual(settings({}, {}).notes, []);
});

test("one classifier for destructive URLs, which knows every word the control's own words do", () => {
  const base = "http://localhost:3000";
  for (const [words, url] of [
    ["Delete", "/projects/42/delete"],
    ["Remove", "/members/remove?id=3"],
    ["Destroy", "/destroy"],
    ["Erase", "/data/erase"],
    ["Wipe", "/wipe"],
    ["Discard", "/drafts/discard"],
    ["Deactivate", "/deactivate"],
    ["Close account", "/close-account"],
    ["Cancel subscription", "/cancel_subscription"],
    ["Cancel my plan", "/cancel-my-plan"],
    ["Cancel account", "/settings/cancel-account"],
    ["Pay", "/pay"],
    ["Buy", "/buy"],
    ["Purchase", "/purchase"],
    ["Checkout", "/checkout"],
    ["Check out", "/check-out"],
    ["Place order", "/place-order"],
    ["Unsubscribe", "/unsubscribe"],
    ["Sign out", "/sign-out"],
    ["Signout", "/signout"],
    ["Log out", "/log-out"],
    ["Logout", "/logout"],
    ["Revoke", "/tokens/revoke"],
  ]) {
    assert.equal(isDestructive(words), true, words);
    assert.equal(isDestructivePath(url, base), true, url);
    assert.equal(isDestructivePath(`${base}${url}`), true, url);
  }
  // In the query, the fragment, a file name, and the host of another site a form posts to.
  for (const url of ["/items?action=delete", "/account#logout", "/pay.html", "https://checkout.stripe.com/c/1"]) assert.equal(isDestructivePath(url, base), true, url);
  for (const url of ["/payments", "/removed-items", "/settings", "/paypal", "/buyers", "/logs/output"]) assert.equal(isDestructivePath(url, base), false, url);
  // The product's own host says nothing.
  assert.equal(isDestructivePath("http://checkout.localhost/settings", "http://checkout.localhost"), false);
});

test("policy: writes on test hosts, destructive writes only when allowed", () => {
  const local = policy({ base: "http://localhost:3000" });
  assert.equal(local.blocks({ write: true }), null);
  assert.match(local.blocks({ write: true, destructive: true }), /allow-writes/);
  assert.equal(policy({ base: "http://localhost:3000", allowWrites: true }).blocks({ write: true, destructive: true }), null);
  const prod = policy({ base: "https://example.com", allowWrites: true });
  assert.match(prod.blocks({ write: true }), /test host/);
  assert.match(prod.blocks({ write: true, destructive: true }), /test host/);
});

test("forbidden URLs: globs, regexes and substrings", () => {
  const m = urlMatcher(["/admin/*", "/^\\/billing(\\/|$)/", "logout"]);
  assert.equal(m("http://x.test/admin/users"), true);
  assert.equal(m("http://x.test/billing"), true);
  assert.equal(m("http://x.test/api/logout?next=/"), true);
  assert.equal(m("http://x.test/settings"), false);
});

test("config: credentials come from the environment, never the file", () => {
  const dir = mkdtempSync(join(tmpdir(), "keyline-smoke-config-"));
  writeFileSync(join(dir, "keyline.smoke.json"), JSON.stringify({ auth: { login: { url: "/login", steps: [{ fill: "#password", value: "hunter2" }] } } }));
  assert.throws(() => loadConfig({ root: dir }), /environment variable/);
  writeFileSync(join(dir, "keyline.smoke.json"), JSON.stringify({ auth: { login: { url: "/login", steps: [{ fill: "#password", env: "SMOKE_PASSWORD" }] } }, maxClicks: 5 }));
  const config = loadConfig({ root: dir });
  assert.equal(settings({}, config).maxClicks, 5);
  assert.equal(settings({ "max-clicks": "9" }, config).maxClicks, 9);
  assert.deepEqual(loadConfig({ root: mkdtempSync(join(tmpdir(), "keyline-none-")) }), { path: null });
  assert.throws(() => settings({ only: "links,nope" }, {}), /no check called 'nope'/);
});

test("arguments: --allow-writes is a flag, not a value-taker", () => {
  const o = parseArgs(["--allow-writes", "--base", "http://localhost:3000", "--only=links"], SMOKE_OPTIONS);
  assert.equal(o["allow-writes"], true);
  assert.equal(o.base, "http://localhost:3000");
  assert.equal(o.only, "links");
});

test("arguments: a value splits at the first = only, and an unknown or valueless option is an error", () => {
  assert.equal(parseArgs(["--base=http://x/?a=b&c=d"], BROWSE_OPTIONS).base, "http://x/?a=b&c=d");
  assert.match(parseArgs(["--bsae", "http://x"], BROWSE_OPTIONS).error, /unknown option --bsae/);
  assert.match(parseArgs(["--strict"], BROWSE_OPTIONS).error, /unknown option --strict/);
  assert.match(parseArgs(["--base"], BROWSE_OPTIONS).error, /--base needs a value/);
  assert.match(parseArgs(["--headed=yes"], BROWSE_OPTIONS).error, /takes no value/);
  assert.deepEqual(parseArgs(["report", "-h"], BROWSE_OPTIONS), { _: ["report"], help: true });
});

test("form values: plausible ones, and ones a field should refuse", () => {
  assert.equal(validValue({ type: "email" }), "keyline.smoke@example.test");
  assert.equal(validValue({ type: "text", name: "full_name" }), "Keyline Tester");
  assert.equal(validValue({ type: "text", minLength: 30 }).length, 30);
  assert.equal(invalidValue({ type: "email" }).value, "not-an-email");
  assert.equal(invalidValue({ type: "number", min: "1" }).value, "0");
  assert.equal(invalidValue({ type: "text", name: "nickname" }), null);
});

test("similarity and layout-shift scoring", () => {
  assert.equal(similarity(["a", "b"], ["a", "b"]), 1);
  assert.equal(similarity(["a", "b"], ["c"]), 0);
  // Two bursts: the larger one is the score.
  const score = cls([
    { t: 100, value: 0.05 },
    { t: 400, value: 0.05 },
    { t: 3000, value: 0.2 },
  ]);
  assert.equal(score.value.toFixed(2), "0.20");
});

test("page functions print as one pasteable expression", () => {
  const src = expression("inventory");
  assert.match(src, /^\(function anonymous\(arg/);
  assert.match(src, /keylineHelpers/);
  assert.throws(() => expression("nope"));
});

test("a dead control is a question unless a control with its name works on the page: then it's a repeat, a fix", () => {
  const control = (i, text, extra = {}) => ({ i, kind: "button", tag: "button", text, sel: `#b${i}`, ...extra });
  const share = control(1, "Share");
  const shareAgain = control(2, "  share ");
  const bell = control(3, "Notifications");
  const docs = control(4, "Docs", { kind: "link", tag: "a", hrefRaw: "/docs", placeholder: false });
  const soon = control(5, "Pricing", { kind: "link", tag: "a", hrefRaw: "#", placeholder: true });
  const docsButton = control(6, "Docs");
  const unnamed = control(7, "");
  const inventory = { clickables: [share, shareAgain, bell, docs, soon, docsButton, unnamed] };

  // Share worked when clicked; the link to /docs goes where it says; a placeholder link and a dead control don't count.
  const works = workingNames(inventory, { worked: [share], dead: [shareAgain, bell, docsButton, unnamed] });
  assert.deepEqual([...works].sort(), ["docs", "share"]);

  const repeat = deadControl(shareAgain, works);
  assert.equal(repeat.kind, "fix", "the same name, case and spacing aside");
  assert.match(repeat.detail, /Remove the repeat/);
  assert.equal(deadControl(docsButton, works).kind, "fix", "a dead button beside a link that works, by the same name");
  const sole = deadControl(bell, works);
  assert.equal(sole.kind, "question");
  assert.match(sole.detail, /only place its feature lives/);
  assert.equal(deadControl(unnamed, works).kind, "question", "no name, nothing to repeat");
  // Two dead controls by one name: neither works, so each is the only place, and both are questions.
  const both = workingNames({ clickables: [bell, { ...bell, i: 8, sel: "#b8" }] }, { worked: [], dead: [bell, { ...bell, i: 8, sel: "#b8" }] });
  assert.equal(deadControl(bell, both).kind, "question");
});

test("links: redirect chains and loops are followed hop by hop", async () => {
  const server = createServer((req, res) => {
    const hops = { "/a": "/b", "/b": "/c", "/c": "/done", "/loop1": "/loop2", "/loop2": "/loop1" };
    if (hops[req.url]) res.writeHead(301, { location: hops[req.url] }).end();
    else if (req.url === "/done") res.writeHead(200).end("ok");
    else res.writeHead(404).end();
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const base = `http://127.0.0.1:${server.address().port}`;
  // The shape of Playwright's APIRequestContext that follow() uses.
  const request = {
    fetch: async (url) => {
      const res = await fetch(url, { redirect: "manual" });
      return { status: () => res.status, headers: () => Object.fromEntries(res.headers), dispose: async () => {} };
    },
  };
  try {
    const chain = await follow(request, `${base}/a`);
    assert.equal(chain.status, 200);
    assert.equal(chain.chain.length, 4);
    assert.equal((await follow(request, `${base}/loop1`)).loop, true);
    assert.equal((await follow(request, `${base}/nope`)).status, 404);
  } finally {
    server.close();
  }
});

/* ── In a browser: the planted bugs ─────────────────────────────────────── */

test("smoke finds every planted bug, and nothing on the working controls", { timeout: 180000 }, async (t) => {
  const browser = await browserOrSkip(t);
  if (!browser) return;
  const s = await serve(SITE);
  const out = mkdtempSync(join(tmpdir(), "keyline-smoke-run-"));
  try {
    const run = await smoke({
      base: s.url,
      root: SITE,
      out,
      browser,
      opts: { skip: "shift", "stuck-ms": "3000", "quiet-ms": "1200" },
      log: () => {},
    });
    const on = (rule, pred = () => true) => run.findings.filter((f) => f.rule === rule && pred(f));
    const sel = (s) => (f) => (f.selector ?? "").includes(s);

    assert.equal(on("flow/dead-click", sel("#export")).length, 1, "the dead Export button");
    assert.equal(on("flow/broken-link", (f) => /missing/.test(f.title)).length, 1, "the link to /missing/");
    assert.equal(on("flow/stuck-loading").length, 1, "the spinner that never stops");
    assert.equal(on("flow/silent-validation", sel("#join")).length, 1, "the form with no error message");
    assert.equal(on("flow/focus-trap").length, 1, "the focus trap");
    assert.equal(on("flow/focus-invisible", sel("#share")).length, 1, "the button with focus styled away");
    assert.equal(on("flow/escape-ignored", sel("#more")).length, 1, "the menu Escape won't close");

    // The working controls aren't reported.
    for (const id of ["#details-toggle", "#share", "#more", "#apply"]) assert.equal(on("flow/dead-click", sel(id)).length, 0, `${id} works`);
    assert.equal(run.findings.filter((f) => f.page === "/about").length, 0, "the clean page is clean");
    // The 404 the walk met is folded into the broken link, not reported again.
    assert.equal(on("runtime/http-status").length, 0);

    // Every smoke finding can be reproduced, and points at the page.
    for (const f of run.findings.filter((f) => f.domain === "flow")) {
      assert.ok(f.steps?.length >= 2, `${f.rule} has steps`);
      assert.match(f.steps[0], /^Open /);
    }
    const dead = on("flow/dead-click", sel("#export"))[0];
    assert.equal(dead.kind, "question", "nothing else on the page exports");
    assert.ok(dead.box && dead.shot === "desktop-light", "the dead click is outlined on the shot");
    assert.equal(dead.file, "index.html", "and found in the source");
  } finally {
    await browser.close();
    await s.close();
  }
});

test("a view the click opens without a reload is checked by the clicks, whatever else runs", { timeout: 120000 }, async (t) => {
  const browser = await browserOrSkip(t);
  if (!browser) return;
  const site = mkdtempSync(join(tmpdir(), "keyline-smoke-state-"));
  writeFileSync(
    join(site, "index.html"),
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Projects</title></head><body><main><h1>Projects</h1>
<button id="archive" type="button">Show the archive</button>
<p id="view">Every live project, listed here for the whole team to read through together.</p>
<script>
document.getElementById("archive").addEventListener("click", () => {
  history.pushState({}, "", "/archive");
  document.getElementById("view").textContent = "Archived projects from earlier years, kept for reference and never edited.";
});
</script></main></body></html>`,
  );
  const s = await serve(site);
  try {
    const run = await smoke({ base: s.url, root: site, out: mkdtempSync(join(tmpdir(), "keyline-smoke-state-out-")), browser, opts: { only: "clicks" }, log: () => {} });
    assert.deepEqual(run.checks, ["clicks"]);
    assert.equal(run.findings.filter((f) => f.rule === "flow/state-lost").length, 1, "/archive answers 404 when opened fresh");
  } finally {
    await browser.close();
    await s.close();
  }
});

test("dead clicks are sorted into questions and repeats: placeholder links, the only place a feature lives, a second button that does nothing", { timeout: 120000 }, async (t) => {
  const browser = await browserOrSkip(t);
  if (!browser) return;
  const site = mkdtempSync(join(tmpdir(), "keyline-smoke-kinds-"));
  writeFileSync(
    join(site, "index.html"),
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Settings</title></head><body>
<header><button id="bell" type="button">Notifications</button><button id="save-top" type="button">Save</button></header>
<main><h1>Settings</h1><p id="state">Nothing saved yet.</p>
<button id="save" type="button">Save</button>
<footer><a href="#">Careers</a> <a href="">Press</a> <a href="#" id="refresh" onclick="location.reload()">Refresh</a></footer>
<script>document.getElementById("save").addEventListener("click", () => { document.getElementById("state").textContent = "Saved just now."; });</script>
</main></body></html>`,
  );
  const s = await serve(site);
  try {
    const run = await smoke({ base: s.url, root: site, out: mkdtempSync(join(tmpdir(), "keyline-smoke-kinds-out-")), browser, opts: { only: "clicks" }, log: () => {} });
    const dead = run.findings.filter((f) => f.rule === "flow/dead-click");
    const at = (id) => dead.find((f) => f.selector === id);
    assert.equal(at("#bell")?.kind, "question", "the only place notifications live");
    assert.match(at("#bell").detail, /only place its feature lives/);
    assert.equal(at("#save-top")?.kind, "fix", "a repeat of the Save that works");
    assert.match(at("#save-top").detail, /Remove the repeat/);
    assert.equal(at("#save"), undefined, "the Save that works isn't reported");
    const placeholders = dead.find((f) => /links go nowhere/.test(f.title));
    assert.equal(placeholders?.kind, "question");
    assert.match(placeholders.detail, /a page that doesn't exist yet/);
    assert.match(placeholders.evidence, /^“Careers”, “Press” — /, "an empty href reloads the page, and goes nowhere too; a # link that reloads on purpose works");
    assert.equal(dead.length, 3, dead.map((f) => f.title).join("; "));
  } finally {
    await browser.close();
    await s.close();
  }
});

test("watching a page again stops the watcher before it", async (t) => {
  const browser = await browserOrSkip(t);
  if (!browser) return;
  try {
    const page = await browser.newPage();
    await page.setContent("<main><p>One</p></main>");
    await page.evaluate(PAGE.watch);
    await page.evaluate(() => {
      window.__firstWatch = window.__klWatch;
      window.__firstWatch.armed = true;
    });
    await page.evaluate(PAGE.watch);
    await page.evaluate(() => document.querySelector("main").append(document.createElement("p")));
    assert.equal(await page.evaluate(() => window.__firstWatch.count), 0);
  } finally {
    await browser.close();
  }
});

test("a probe printed for an agent's own browser names elements as the runner does", { timeout: 60000 }, async (t) => {
  const browser = await browserOrSkip(t);
  if (!browser) return;
  const s = await serve(SITE);
  try {
    const look = async (context, run) => {
      const page = await context.newPage();
      await page.goto(`${s.url}/`);
      const result = await run(page);
      await context.close();
      return result;
    };
    const selectors = (inventory, audit) => [...inventory.clickables.map((c) => c.sel), ...inventory.links.map((l) => l.sel), ...audit.filter((f) => f.selector).map((f) => f.selector)];
    const runner = await look(await openPass(browser, {}), async (page) => selectors(await page.evaluate(PAGE.inventory), await page.evaluate(auditProbe, { viewport: "desktop", theme: "light", firstPass: true })));
    const agent = await look(await browser.newContext(), async (page) => selectors(await page.evaluate(probeExpression("inventory")), await page.evaluate(probeExpression("audit"))));
    assert.ok(runner.length > 10);
    assert.deepEqual(agent, runner);
  } finally {
    await browser.close();
    await s.close();
  }
});
