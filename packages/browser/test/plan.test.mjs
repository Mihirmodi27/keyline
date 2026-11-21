import { strict as assert } from "node:assert";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import { deflateSync } from "node:zlib";
import { run } from "../browse.mjs";
import { ASK, planProblems, projectShip, rankChanges } from "../browse/plan.mjs";
import { cropPng, decodePng, pngHeader, pngSize } from "../browse/png.mjs";
import { browserOrSkip } from "./helpers.mjs";

/**
 * A real PNG, written here rather than with png.mjs so each checks the other:
 * one flat colour by default, so the page has a shot to crop and the browser
 * one to decode, or `paint(x, y)`'s [r, g, b] for each pixel.
 */
function png(width, height, paint = () => [0xd8, 0xd8, 0xd8]) {
  const crc32 = (buf) => {
    let c = ~0;
    for (const byte of buf) {
      c ^= byte;
      for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
    return ~c >>> 0;
  };
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type, "latin1"), data]);
    const frame = Buffer.alloc(8 + data.length + 4);
    frame.writeUInt32BE(data.length, 0);
    body.copy(frame, 4);
    frame.writeUInt32BE(crc32(body), 8 + data.length);
    return frame;
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8; // bits per channel
  header[9] = 2; // RGB
  const rows = Array.from({ length: height }, (_, y) => {
    const row = Buffer.alloc(1 + width * 3); // filter byte 0: none
    for (let x = 0; x < width; x++) row.set(paint(x, y), 1 + x * 3);
    return row;
  });
  const pixels = deflateSync(Buffer.concat(rows));
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", header), chunk("IDAT", pixels), chunk("IEND", Buffer.alloc(0))]);
}

const BOX = { x: 40, y: 200, w: 600, h: 180 };

/** Two changes and two calls, written lowest points first, so the page has to rank them. */
const PLAN = {
  version: 1,
  kind: "plan",
  title: "Overview",
  target: "/",
  base: "http://localhost:4321",
  now: { design: 5, ship: 5 },
  after: { design: 8, ship: 8 },
  changes: [
    {
      id: "c1",
      title: "Phone header fits the screen",
      domain: "layout",
      law: "layout law 13",
      points: 0.5,
      lifts: "cap 6",
      detail: "The bell moves up beside the title; the page stops scrolling sideways at 390px.",
      evidence: "scrollWidth 412 → 390",
      files: ["src/components/Header.tsx"],
      before: { shot: "../shots/index--desktop-light.png", box: BOX },
      after: { shot: "after/shots/index--desktop-light.png", box: BOX },
      status: "proposed",
    },
    {
      id: "c2",
      title: "One readable quiet tier",
      domain: "color",
      law: "color law 3",
      points: 1,
      lifts: "cap 6",
      detail: "--text-3 3.55 → 4.91:1 on the page; every caption, axis label and 'vs prior' line.",
      evidence: "3.55:1 → 4.91:1",
      files: ["styles.css"],
      before: { shot: "../shots/index--desktop-light.png", box: BOX },
      after: { shot: "after/missing.png", box: BOX },
      status: "approved",
    },
  ],
  calls: [
    { id: "k1", title: "Switch workspace", why: "Button does nothing; broken before polish ran", cap: 6, findings: ["f12"], answer: null },
    { id: "k2", title: "Search", why: "Enter does nothing", cap: 7, findings: ["f14"], answer: "honest" },
  ],
  approved: null,
};

/** A report folder with the critique's shot, one sample screen made, and `plan` as plan.json. */
function reportDir(plan = PLAN) {
  const dir = mkdtempSync(join(tmpdir(), "keyline-plan-"));
  mkdirSync(join(dir, "shots"));
  mkdirSync(join(dir, "plan", "after", "shots"), { recursive: true });
  writeFileSync(join(dir, "shots", "index--desktop-light.png"), png(1440, 900));
  writeFileSync(join(dir, "plan", "after", "shots", "index--desktop-light.png"), png(1440, 900));
  writeFileSync(join(dir, "plan", "plan.json"), typeof plan === "string" ? plan : JSON.stringify(plan, null, 2));
  return dir;
}

/** Run `keyline plan` with stdout and stderr caught. */
async function plan(...argv) {
  const out = [];
  const err = [];
  const { log, error } = console;
  console.log = (...a) => out.push(a.join(" "));
  console.error = (...a) => err.push(a.join(" "));
  try {
    return { code: await run(["plan", ...argv]), stdout: out.join("\n"), stderr: err.join("\n") };
  } finally {
    Object.assign(console, { log, error });
  }
}

test("keyline plan renders plan.html: changes ranked by points, the calls, the projection, and how to answer", async () => {
  const dir = reportDir();
  const r = await plan(dir);
  assert.equal(r.code, 0, r.stderr);
  assert.equal(r.stdout, join(dir, "plan", "plan.html"));
  const html = readFileSync(join(dir, "plan", "plan.html"), "utf8");

  // Ranked: one point before half a point, whatever the file's order.
  assert.ok(html.indexOf('id="c2"') < html.indexOf('id="c1"'), "the change worth more comes first");
  assert.deepEqual(rankChanges(PLAN.changes).map((c) => c.id), ["c2", "c1"]);
  assert.match(html, /<span>\+1<\/span><span>lifts cap 6<\/span><span>color law 3<\/span>/);
  assert.match(html, /<span class="status status--approved">Approved<\/span>/);
  assert.match(html, /<span>Measured<\/span> 3\.55:1 → 4\.91:1/);

  // Now and after; an unanswered call counts as kept, so the plan reaches 6, not 8.
  assert.match(html, /<p class="label">Now<\/p><p class="big"><b>5<\/b><span>design · 5 ship<\/span>/);
  assert.match(html, /<p class="label">After this plan<\/p><p class="big"><b>8<\/b><span>design · 6 ship<\/span>/);
  assert.match(html, /Ship score this plan reaches<\/p><p class="big"><b>6<\/b><span>\/10<\/span>/);
  assert.match(html, /Held at 6 by Switch workspace \(not answered yet, so counted as kept\)/);
  assert.match(html, /One question with a cap isn(?:'|&#39;)t answered yet, so counted as kept\./, "the after line says what it assumes");
  assert.doesNotMatch(html, /answered as shown/, "never while a call is unanswered");
  assert.deepEqual(projectShip(PLAN).ship, 6);
  assert.equal(projectShip({ ...PLAN, calls: PLAN.calls.map((k) => ({ ...k, answer: "wire" })) }).ship, 8);
  assert.equal(projectShip({ ...PLAN, calls: [{ ...PLAN.calls[1], answer: "keep" }] }).ship, 7);

  // The crop is the report's: the shot as a background, sized and offset to the box, the box outlined.
  // Tighter than the report's, 32px around the box and at least a phone's width, and enlarged to fill the column: no max-width.
  assert.match(html, /class="shot" href="\.\.\/shots\/index--desktop-light\.png" target="_blank" rel="noopener" style="aspect-ratio:664\/266;background-image:url\('\.\.\/shots\/index--desktop-light\.png'\);background-size:216\.867% auto/);
  assert.match(html, /<span class="shot__mark" style="left:4\.819%;top:16\.165%;width:90\.361%;height:67\.669%"><\/span>/);
  assert.doesNotMatch(html, /class="shot"[^>]*max-width/, "a sample fills its column");
  assert.match(html, /background-image:url\('after\/shots\/index--desktop-light\.png'\)/);
  // A sample screen not made yet is a placeholder, never a link to a missing file.
  assert.equal(html.match(/No sample screen yet/g)?.length, 1);
  assert.doesNotMatch(html, /missing\.png/);

  // Each call with its three answers, the cap it holds, and the answer given.
  assert.match(html, /holds the ship score at 6 while kept/);
  for (const label of ["Wire it", "Make it honest", "Keep it"]) assert.equal(html.match(new RegExp(`<dt>${label}`, "g"))?.length, 2, label);
  assert.match(html, /<div class="answer answer--chosen"><dt>Make it honest <span class="answer__mark">Your answer<\/span>/);
  assert.match(html, /The ship score stays at 7 at most, named “by your choice”/);
  assert.match(html, /Not answered yet: the projection counts it as kept\./);
  assert.match(html, /<a href="\.\.\/index\.html#f12">/);

  // Static: approval happens in the chat.
  assert.ok(html.includes(`<p class="ask">${ASK}</p>`));
  assert.equal(ASK, "Approve, choose changes, or send back: answer in the chat.");
  assert.doesNotMatch(html, /<button|<script|<form|<input/);
});

test("an approved plan says when, and asks nothing more", async () => {
  const dir = reportDir({ ...PLAN, approved: "2026-11-21" });
  assert.equal((await plan(dir)).code, 0);
  const html = readFileSync(join(dir, "plan", "plan.html"), "utf8");
  assert.match(html, /Approved 21 Nov 2026: only the approved changes are made\./);
  assert.ok(!html.includes(ASK));
});

test("plan --inline embeds each screen cropped to its box, so plan.html stands alone", async () => {
  const dir = reportDir();
  writeFileSync(join(dir, "shots", "index--desktop-light.png"), png(1440, 900, where));
  const r = await plan(dir, "--inline");
  assert.equal(r.code, 0, r.stderr);
  assert.equal(r.stderr, "", "small enough: no warning");
  const html = readFileSync(join(dir, "plan", "plan.html"), "utf8");
  assert.doesNotMatch(html, /\.\.\/shots\/|after\/shots\/|\.\.\/index\.html|href=/, "nothing points beside the page");
  const images = [...html.matchAll(/url\('data:image\/png;base64,([^']+)'\)/g)].map((m) => Buffer.from(m[1], "base64"));
  assert.equal(images.length, 3, "two befores and one after; the missing after stays a placeholder");
  // Only the crop the page shows, 664 × 266 at x 8, y 157 (as the test above measures it), not the 1440 × 900 shot.
  for (const image of images) assert.deepEqual(pngHeader(image), { width: 664, height: 266 });
  const before = decodePng(images[0]);
  assert.deepEqual(pixelAt(before, 10, 10), where(18, 167));
  // Shown whole, the box outlined where it falls in the crop: the same place as on the full shot.
  assert.match(html, /style="aspect-ratio:664\/266;background-image:url\('data:image\/png;base64,[^']+'\);background-size:100\.000% auto;background-position:0% 0%"><span class="shot__mark" style="left:4\.819%;top:16\.165%;width:90\.361%;height:67\.669%">/);
  assert.match(html, /<code>f12<\/code>/);

  // Past the limit, it says so.
  const warned = [];
  const { renderPlanDir } = await import("../browse/plan.mjs");
  renderPlanDir(dir, { inline: true, limit: 1000, warn: (m) => warned.push(m) });
  assert.match(warned[0], /^plan\.html is 0\.\d MB with its screens embedded, over the 0\.0 MB .*: the cropped screens are large/);
});

test("plan --inline embeds a shot it can't crop whole, and names it when the page grows too big", async () => {
  const dir = reportDir({ ...PLAN, changes: [{ ...PLAN.changes[0], before: { shot: "../shots/index--desktop-light.png" } }] });
  const warned = [];
  const { renderPlanDir } = await import("../browse/plan.mjs");
  renderPlanDir(dir, { inline: true, limit: 1000, warn: (m) => warned.push(m) });
  const html = readFileSync(join(dir, "plan", "plan.html"), "utf8");
  const whole = html.match(/<div class="shot shot--whole"><img src="data:image\/png;base64,([^"]+)"/);
  assert.ok(whole, "the shot with no box goes in whole");
  assert.deepEqual(pngHeader(Buffer.from(whole[1], "base64")), { width: 1440, height: 900 });
  assert.match(warned[0], /1 screen went in whole, not cropped: \.\.\/shots\/index--desktop-light\.png\.$/);
});

test("a change worth no points that a cap needs says so, instead of +0", async () => {
  const needed = { ...PLAN.changes[0], id: "c3", title: "Token names for raw colours", points: 0, lifts: "cap 7 (with c4)" };
  const unneeded = { ...PLAN.changes[0], id: "c4", title: "A rename", points: 0, lifts: undefined };
  const dir = reportDir({ ...PLAN, changes: [...PLAN.changes, needed, unneeded] });
  assert.equal((await plan(dir)).code, 0);
  const html = readFileSync(join(dir, "plan", "plan.html"), "utf8");
  const item = (id) => html.slice(html.indexOf(`id="${id}"`), html.indexOf("</article>", html.indexOf(`id="${id}"`)));
  assert.match(item("c3"), /<p class="item__meta"><span>Needed for cap 7 \(with c4\)<\/span><span>layout law 13<\/span>/);
  assert.doesNotMatch(item("c3"), /\+0|lifts cap/, "the cap is said once, and no +0");
  assert.match(item("c1"), /<span>\+0\.5<\/span><span>lifts cap 6<\/span>/, "points above 0 show as before");
  assert.match(item("c4"), /<span>\+0<\/span><span>layout law 13<\/span>/, "0 points with no cap to lift stays +0");
});

test("a change nothing visible marks says so plainly, and has no screens", async () => {
  const quiet = { ...PLAN.changes[0], id: "c3", title: "Colours become tokens", points: 0, lifts: "cap 7", visible: false, before: undefined, after: undefined };
  const dir = reportDir({ ...PLAN, changes: [quiet] });
  const r = await plan(dir);
  assert.equal(r.code, 0, r.stderr);
  const html = readFileSync(join(dir, "plan", "plan.html"), "utf8");
  assert.match(html, /<p class="item__invisible">Nothing visible changes<\/p>/);
  assert.doesNotMatch(html, /No sample screen yet|<div class="pair"|class="sample__none/);

  assert.deepEqual(planProblems({ ...PLAN, changes: [{ ...PLAN.changes[0], visible: false }] }), [
    "change c1: before must be left out when visible is false: nothing a reader sees changes, so there's no screen to show",
    "change c1: after must be left out when visible is false: nothing a reader sees changes, so there's no screen to show",
  ]);
  assert.deepEqual(planProblems({ ...PLAN, changes: [{ ...PLAN.changes[0], visible: "no" }] }), ['change c1: visible must be true or false when given, got "no"']);
  assert.deepEqual(planProblems({ ...PLAN, changes: [{ ...PLAN.changes[0], visible: true }] }), [], "visible: true is the default, said");
});

/** A call that isn't a dead control: its own answers, one that lifts the cap and one that holds it. */
const ALERT = {
  id: "k3",
  title: "The bounce-rate alert",
  why: "The only item asking for action sits fifth in the feed.",
  cap: 7,
  findings: ["f40"],
  options: [
    { id: "pin", label: "Pin it above the feed", does: "Open alerts sit above the activity feed", lifts: true },
    { id: "keep", label: "Keep the order", does: "The feed stays in time order", lifts: false },
  ],
  answer: null,
};

test("a call can offer its own answers: the page lists them, and the projection holds its cap until one that lifts it", async () => {
  const dir = reportDir({ ...PLAN, calls: [ALERT] });
  assert.equal((await plan(dir)).code, 0);
  const html = readFileSync(join(dir, "plan", "plan.html"), "utf8");
  const call = html.slice(html.indexOf('id="k3"'));
  assert.match(call, /<dt>Pin it above the feed<\/dt><dd>Open alerts sit above the activity feed <span class="answer__score">Cap lifted\.<\/span>/);
  assert.match(call, /<dt>Keep the order<\/dt><dd>The feed stays in time order <span class="answer__score">The ship score stays at 7 at most, named “by your choice”\.<\/span>/);
  assert.doesNotMatch(call, /Wire it|Make it honest|Keep it/, "only the call's own answers");
  assert.match(html, /Held at 7 by The bounce-rate alert \(not answered yet, so counted as kept\)/);

  assert.equal(projectShip({ ...PLAN, calls: [ALERT] }).ship, 7, "not answered yet: kept");
  assert.equal(projectShip({ ...PLAN, calls: [{ ...ALERT, answer: "keep" }] }).ship, 7, "an answer that doesn't lift the cap holds it");
  assert.equal(projectShip({ ...PLAN, calls: [{ ...ALERT, answer: "pin" }] }).ship, 8, "one that does lifts it");
  // The chosen answer is marked, by its own id.
  const pinned = reportDir({ ...PLAN, calls: [{ ...ALERT, answer: "pin" }] });
  assert.equal((await plan(pinned)).code, 0);
  assert.match(readFileSync(join(pinned, "plan", "plan.html"), "utf8"), /<div class="answer answer--chosen"><dt>Pin it above the feed <span class="answer__mark">Your answer<\/span>/);
});

test("a call's own answers are checked: unique ids, a label and what it does, lifts true or false, and the answer one of them", () => {
  const broken = {
    ...ALERT,
    options: [
      { id: "pin", label: "", does: "Open alerts sit above the activity feed", lifts: "yes" },
      { id: "pin", label: "Pin it again", lifts: true },
      "keep",
    ],
    answer: "wire",
  };
  assert.deepEqual(planProblems({ ...PLAN, calls: [broken] }), [
    "call k3: options[0].label must be a non-empty string",
    'call k3: options[0].lifts must be true (the answer lifts the cap) or false (it holds it), got "yes"',
    'call k3: options[1].id "pin" is already used by options[0]: option ids must be unique within a call',
    "call k3: options[1].does must say what polish does for this answer, a non-empty string",
    'call k3: options[2] must be { "id", "label", "does", "lifts" }, got "keep"',
    'call k3: answer must be null, "pin", got "wire"',
  ]);
  assert.deepEqual(planProblems({ ...PLAN, calls: [{ ...ALERT, options: [] }] }), ['call k3: options must be a list of { "id", "label", "does", "lifts" } when given, at least one, got []']);
  assert.deepEqual(planProblems({ ...PLAN, calls: [{ ...ALERT, answer: "keep" }] }), []);
  // Without options, the three answers.
  assert.deepEqual(planProblems({ ...PLAN, calls: [{ ...PLAN.calls[0], answer: "pin" }] }), ['call k1: answer must be null, "wire", "honest", "keep", got "pin"']);
});

test("a broken plan.json exits 2, naming each field and the change or call it's in", async () => {
  const broken = {
    ...PLAN,
    version: 2,
    now: { design: 5, ship: 6 },
    after: { design: "8" },
    changes: [
      { ...PLAN.changes[0], points: "1", status: "maybe", before: { shot: "x.png", box: { x: 0, y: 0, w: 0, h: 10 } } },
      { ...PLAN.changes[1], id: "c1", files: "styles.css" },
      { title: "No id" },
    ],
    calls: [{ ...PLAN.calls[0], cap: 11, answer: "later" }, { ...PLAN.calls[1], id: "c1", title: "" }],
    approved: "soon",
  };
  const problems = planProblems(broken);
  for (const line of [
    "version must be 1, got 2",
    "now.ship can't be above now.design (6 > 5): the ship score is held under every cap the design score is",
    'after.design must be a number from 0 to 10, got "8"',
    "after.ship must be a number from 0 to 10, got nothing",
    'change c1: points must be a number of 0 or more, got "1"',
    'change c1: status must be one of proposed, approved, declined, done, got "maybe"',
    'change c1: before.box must be { x, y, w, h } in the shot\'s CSS pixels, w and h above 0, got {"x":0,"y":0,"w":0,"h":10}',
    "change c1 (changes[1]): id is already used by change c1: ids must be unique across changes and calls",
    'change c1: files must be a list of paths when given, got "styles.css"',
    "changes[2]: id must be a non-empty string",
    "changes[2]: law must be a non-empty string",
    "call k1: cap must be the ship score it holds while kept, a number from 0 to 10, got 11",
    'call k1: answer must be null, "wire", "honest", "keep", got "later"',
    "call c1 (calls[1]): id is already used by change c1: ids must be unique across changes and calls",
    "call c1: title must be a non-empty string",
    'approved must be null, or the ISO date it was approved (2026-11-21), got "soon"',
  ]) {
    assert.ok(problems.includes(line), `expected "${line}" in:\n${problems.join("\n")}`);
  }

  const dir = reportDir(broken);
  const r = await plan(dir);
  assert.equal(r.code, 2);
  assert.match(r.stderr, /^keyline plan: .*plan\.json:\n {2}- version must be 1, got 2/);
  assert.match(r.stderr, /change c1: points must be a number/);
  assert.equal(r.stdout, "");

  assert.equal((await plan(reportDir("{ not json"))).code, 2);
  const none = await plan(mkdtempSync(join(tmpdir(), "keyline-plan-none-")));
  assert.equal(none.code, 2);
  assert.match(none.stderr, /no plan here: the plan step writes plan\/plan\.json in the report folder first/);
  assert.deepEqual(planProblems([]), ["the plan must be a JSON object, got []"]);
});

test("keyline plan: usage errors exit 2, --help 0", async () => {
  assert.equal((await plan("a", "b")).code, 2);
  assert.match((await plan("--out", "x")).stderr, /keyline plan: unknown option --out \(try --help\)/);
  const help = await plan("--help");
  assert.equal(help.code, 0);
  assert.match(help.stdout, /keyline plan \[DIR\]/);
});

test("pngSize reads a PNG's header, and nothing else", () => {
  const dir = mkdtempSync(join(tmpdir(), "keyline-png-"));
  writeFileSync(join(dir, "a.png"), png(390, 1200));
  writeFileSync(join(dir, "b.png"), "not a png at all, though long enough");
  assert.deepEqual(pngSize(join(dir, "a.png")), { width: 390, height: 1200 });
  assert.equal(pngSize(join(dir, "b.png")), null);
});

/** Each pixel says where it is, so a crop can be checked pixel for pixel. */
const where = (x, y) => [x & 0xff, y & 0xff, ((x >> 8) << 4) | (y >> 8)];
const pixelAt = (image, x, y) => [...image.pixels.subarray((y * image.width + x) * image.bpp, (y * image.width + x) * image.bpp + 3)];

test("cropPng cuts the region out, pixel for pixel", () => {
  const image = png(700, 520, where);
  const decoded = decodePng(image);
  assert.deepEqual([decoded.width, decoded.height, decoded.bpp], [700, 520, 3]);
  assert.deepEqual(pixelAt(decoded, 300, 260), where(300, 260));
  const cut = cropPng(image, { x: 270, y: 300, w: 400, h: 200 });
  assert.deepEqual(pngHeader(cut), { width: 400, height: 200 });
  const back = decodePng(cut);
  for (const [x, y] of [[0, 0], [399, 199], [123, 45]]) assert.deepEqual(pixelAt(back, x, y), where(270 + x, 300 + y));
  assert.equal(cropPng(Buffer.from("not a png"), { x: 0, y: 0, w: 1, h: 1 }), null);
});

test("the plan page fills its column with each crop, one per row, at 1440 and 390, light and dark, with no console errors or sideways scroll", { timeout: 60000 }, async (t) => {
  const browser = await browserOrSkip(t);
  if (!browser) return;
  try {
    const dir = reportDir();
    assert.equal((await plan(dir)).code, 0);
    const inline = reportDir();
    assert.equal((await plan(inline, "--inline")).code, 0);
    for (const [folder, colorScheme, width] of [[dir, "light", 390], [dir, "dark", 390], [inline, "light", 390], [dir, "light", 1440], [inline, "dark", 1440]]) {
      const context = await browser.newContext({ viewport: { width, height: 844 }, colorScheme });
      const page = await context.newPage();
      const errors = [];
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      page.on("pageerror", (e) => errors.push(String(e)));
      page.on("requestfailed", (req) => errors.push(`${req.url()} failed`));
      await page.goto(pathToFileURL(join(folder, "plan", "plan.html")).href);
      const { scrollWidth, background, pairColumns, column, shots, marks } = await page.evaluate(() => {
        const rect = (el) => el.getBoundingClientRect();
        const wrap = getComputedStyle(document.querySelector(".wrap"));
        const shots = [...document.querySelectorAll(".sample .shot")];
        return {
          scrollWidth: document.documentElement.scrollWidth,
          background: getComputedStyle(document.body).backgroundColor,
          pairColumns: getComputedStyle(document.querySelector(".pair")).gridTemplateColumns.split(" ").length,
          column: rect(document.querySelector(".wrap")).width - parseFloat(wrap.paddingLeft) - parseFloat(wrap.paddingRight),
          shots: shots.map((s) => ({ width: rect(s).width, height: rect(s).height })),
          // Where each outline sits in the crop it's drawn on (inside the frame's border), as fractions of it.
          marks: shots.map((s) => {
            const [o, m] = [rect(s), rect(s.querySelector(".shot__mark"))];
            const [x, y] = [o.left + s.clientLeft, o.top + s.clientTop];
            return [(m.left - x) / s.clientWidth, (m.top - y) / s.clientHeight, m.width / s.clientWidth, m.height / s.clientHeight];
          }),
        };
      });
      const where = `${colorScheme} at ${width}`;
      assert.deepEqual(errors, [], where);
      assert.ok(scrollWidth <= width, `${where}: the page is ${scrollWidth}px wide`);
      assert.equal(pairColumns, 1, `${where}: before and after, one per row`);
      assert.equal(background, colorScheme === "dark" ? "rgb(11, 11, 11)" : "rgb(255, 255, 255)");
      assert.equal(shots.length, 3);
      for (const shot of shots) {
        // The crop fills the column, on a phone the screen's width, at its own shape, whole.
        assert.equal(Math.round(shot.width), width === 390 ? 390 : column, `${where}: a sample fills the column`);
        assert.ok(Math.abs(shot.height - (shot.width * 266) / 664) < 1, `${where}: the crop isn't cut short (${shot.width} × ${shot.height})`);
      }
      // The outline lands on the box: 32px in from the crop's left, 43px down, 600 × 180 of 664 × 266.
      for (const mark of marks) {
        const expected = [32 / 664, 43 / 266, 600 / 664, 180 / 266];
        assert.ok(mark.every((n, i) => Math.abs(n - expected[i]) < 0.01), `${where}: the outline is at ${mark.map((n) => n.toFixed(3))}`);
      }
      await context.close();
    }

    // A browser's own screenshot, with every row filter it chooses, decodes and crops to what it shows.
    const page = await browser.newPage({ viewport: { width: 400, height: 300 } });
    await page.setContent(`<body style="margin:0;background:rgb(10,20,30)"><div style="margin:100px 0 0 200px;width:50px;height:40px;background:rgb(250,128,4)"></div>`);
    const shot = await page.screenshot();
    const image = decodePng(shot);
    assert.deepEqual([image.width, image.height], [400, 300]);
    assert.deepEqual(pixelAt(image, 5, 5), [10, 20, 30]);
    assert.deepEqual(pixelAt(decodePng(cropPng(shot, { x: 190, y: 90, w: 30, h: 30 })), 15, 15), [250, 128, 4]);
  } finally {
    await browser.close();
  }
});

/** A taste change: offered unticked, with why it's a choice and the standard it's made knowing. */
const EDGES = {
  id: "o1",
  kind: "optional",
  title: "Stronger field and switch edges",
  law: "color law 5",
  points: 0,
  detail: "Field and switch borders from --line to --line-strong.",
  why: "Depends on the theme: quiet edges suit a calm product.",
  standard: "WCAG 1.4.11: 3:1 for control boundaries",
  evidence: "1.47:1",
  before: { shot: "../shots/index--desktop-light.png", box: BOX },
  after: { shot: "after/shots/index--desktop-light.png", box: BOX },
};

/** A question with no cap: the only place notifications live, with what each answer does. */
const BELL = {
  id: "q1",
  kind: "question",
  title: "Notifications bell",
  why: "The only place notifications live, and it does nothing.",
  findings: ["f20"],
  options: [
    { id: "wire", label: "Wire a small panel", does: "Polish builds a panel listing the last ten notifications." },
    { id: "leave", label: "Leave it", does: "Polish leaves it, and records your answer." },
  ],
  answer: "wire",
};

/** A question with a cap: how a phone reaches the nav is the owner's to choose, and it holds the score until then. */
const TOPBAR = {
  id: "q2",
  kind: "question",
  title: "Top bar on a phone",
  why: "At 390px the nav is gone, with no way to it.",
  cap: 6,
  options: [
    { id: "menu", label: "Add a menu button", does: "A menu button opens the nav in a sheet.", lifts: true },
    { id: "keep", label: "Keep it", does: "The nav stays desktop only.", lifts: false },
  ],
  answer: null,
};

const KINDS_PLAN = { ...PLAN, changes: [...PLAN.changes, EDGES], calls: [BELL, TOPBAR, PLAN.calls[1]] };

test("an optional change needs why it's a choice, 0 points and no cap to lift; it may leave out its status", () => {
  assert.deepEqual(planProblems({ ...PLAN, changes: [EDGES] }), [], "status left out: proposed");
  assert.deepEqual(planProblems({ ...PLAN, changes: [{ ...EDGES, status: "declined" }] }), []);
  assert.deepEqual(planProblems({ ...PLAN, changes: [{ ...EDGES, why: " ", points: 0.5, lifts: "cap 7", standard: 3 }] }), [
    "change o1: standard must be a string when given, got 3",
    "change o1: why must say why it's a choice, a non-empty string: an optional change is offered, not needed",
    "change o1: points must be 0: an optional change never moves a score, got 0.5",
    'change o1: lifts must be left out: an optional change never lifts a cap, got "cap 7"',
  ]);
  // A kind it doesn't know is checked as a fix, which needs a status.
  assert.deepEqual(planProblems({ ...PLAN, changes: [{ ...EDGES, kind: "taste" }] }), [
    'change o1: kind must be "fix" or "optional" when given, got "taste"',
    "change o1: status must be one of proposed, approved, declined, done, got nothing",
  ]);
  // A fix still needs its status, as every change did.
  assert.deepEqual(planProblems({ ...PLAN, changes: [{ ...PLAN.changes[0], kind: "fix", status: undefined }] }), ["change c1: status must be one of proposed, approved, declined, done, got nothing"]);
});

test("a question may leave out its cap, and then lists what each answer does; one with a cap is checked as any call", () => {
  assert.deepEqual(planProblems({ ...PLAN, calls: [BELL] }), [], "options without lifts: no cap to lift");
  assert.deepEqual(planProblems({ ...PLAN, calls: [{ ...BELL, cap: null }] }), [], "a null cap is no cap");
  assert.deepEqual(planProblems({ ...PLAN, calls: [{ ...BELL, options: undefined, answer: null }] }), [
    'call q1: options must list the answers a question with no cap offers, at least one { "id", "label", "does" }: the three defaults are about a cap',
  ]);
  assert.deepEqual(planProblems({ ...PLAN, calls: [{ ...BELL, options: [{ id: "wire", label: "Wire it", lifts: "maybe" }] }] }), [
    "call q1: options[0].does must say what polish does for this answer, a non-empty string",
    'call q1: options[0].lifts must be true (the answer lifts the cap) or false (it holds it), got "maybe"',
  ]);
  // Only a question may go without a cap.
  assert.deepEqual(planProblems({ ...PLAN, calls: [{ ...BELL, kind: undefined }] }), [
    'call q1: cap must be the ship score it holds while kept, a number from 0 to 10; only a question (kind "question") may leave it out, got nothing',
    "call q1: options[0].lifts must be true (the answer lifts the cap) or false (it holds it), got nothing",
    "call q1: options[1].lifts must be true (the answer lifts the cap) or false (it holds it), got nothing",
  ]);
  assert.deepEqual(planProblems({ ...PLAN, calls: [{ ...BELL, kind: "ask" }] }).slice(0, 1), ['call q1: kind must be "question" when given, got "ask"']);
  // A question with a cap: its options need lifts, and the old default answers still work without options.
  assert.deepEqual(planProblems({ ...PLAN, calls: [TOPBAR] }), []);
  assert.deepEqual(planProblems({ ...PLAN, calls: [{ ...TOPBAR, options: [{ ...TOPBAR.options[0], lifts: undefined }] }] }), [
    "call q2: options[0].lifts must be true (the answer lifts the cap) or false (it holds it), got nothing",
  ]);
  assert.deepEqual(planProblems({ ...PLAN, calls: [{ ...TOPBAR, options: undefined, answer: "honest" }] }), []);
  assert.deepEqual(planProblems({ ...PLAN, calls: [{ ...PLAN.calls[0], kind: "question" }] }), [], "an old call, now a question");
});

test("the projection ignores optional changes and questions with no cap; a question with a cap holds the score until an answer lifts it", () => {
  // Search, kept: held at 7.
  const plain = { ...PLAN, calls: [{ ...PLAN.calls[1], answer: "keep" }] };
  assert.equal(projectShip(plain).ship, 7);
  // An optional change and a capless question, answered or not, change nothing.
  for (const bell of [BELL, { ...BELL, answer: null }, { ...BELL, cap: null, answer: "leave" }]) {
    const projected = projectShip({ ...plain, changes: [...plain.changes, EDGES], calls: [bell, ...plain.calls] });
    assert.deepEqual([projected.ship, projected.held.map((k) => k.id)], [7, ["k2"]], JSON.stringify(bell.answer));
  }
  assert.deepEqual(projectShip({ ...PLAN, calls: [{ ...BELL, cap: null, answer: null }] }), { ship: 8, held: [] }, "a null cap isn't a cap of 0");
  assert.deepEqual(rankChanges([...PLAN.changes, EDGES]).map((c) => c.id), ["c2", "c1"], "optional changes aren't ranked among the fixes");
  // The question with a cap: held while unanswered, or answered with what keeps it; lifted by an answer that lifts.
  assert.equal(projectShip({ ...plain, calls: [TOPBAR] }).ship, 6);
  assert.equal(projectShip({ ...plain, calls: [{ ...TOPBAR, answer: "keep" }] }).ship, 6);
  assert.equal(projectShip({ ...PLAN, calls: [{ ...TOPBAR, answer: "menu" }] }).ship, 8);
});

test("the plan page shows fixes, optional changes and questions, each group counted, the optional change unticked", async () => {
  const dir = reportDir(KINDS_PLAN);
  const r = await plan(dir);
  assert.equal(r.code, 0, r.stderr);
  const html = readFileSync(join(dir, "plan", "plan.html"), "utf8");
  const heads = [...html.matchAll(/<h2 class="group__head"><span class="mk mk--(\w+)" aria-hidden="true"><\/span><span>(.*?)<\/span><\/h2>/g)].map((m) => [m[1], m[2].replace(/<[^>]+>/g, "")]);
  assert.deepEqual(heads, [
    ["fix", "Fixes · 2"],
    ["optional", "Optional · 1 · your taste"],
    ["question", "Questions · 3"],
  ]);
  assert.match(html, /<p class="lede"><code>\/<\/code> · <code>http:\/\/localhost:4321<\/code> · 2 fixes · 1 optional · 3 questions · not yet approved<\/p>/);
  const item = (id) => html.slice(html.indexOf(`id="${id}"`), html.indexOf("</article>", html.indexOf(`id="${id}"`)));

  // Fixes ticked and ranked; the optional change unticked, with why it's a choice, its standard, its screens and no score effect.
  assert.match(item("c2"), /<span class="tick tick--on" role="img" aria-label="Ticked"><\/span><span class="item__rank">1<\/span>/);
  assert.match(item("o1"), /<header class="item__head"><span class="tick" role="img" aria-label="Unticked"><\/span><h3 class="item__title">Stronger field and switch edges<\/h3><span class="status status--proposed">Proposed<\/span>/);
  assert.match(item("o1"), /<p class="item__meta"><span>No score effect<\/span><span>color law 5<\/span>/);
  assert.match(item("o1"), /<p class="item__choice"><span>Why it(?:'|&#39;)s a choice:<\/span> Depends on the theme: quiet edges suit a calm product\.<\/p>/);
  assert.match(item("o1"), /<span>Standard<\/span> WCAG 1\.4\.11: 3:1 for control boundaries/);
  assert.match(item("o1"), /<div class="pair">.*Before.*After/s);
  assert.ok(html.indexOf('id="c1"') < html.indexOf('id="o1"') && html.indexOf('id="o1"') < html.indexOf('id="q1"'), "fixes, then optional, then questions");

  // The questions: no score effect, or the cap; the options and what they do, the answer marked.
  assert.match(item("q1"), /<span class="item__cap">No score effect<\/span>/);
  assert.match(item("q1"), /<div class="answer answer--chosen"><dt>Wire a small panel <span class="answer__mark">Your answer<\/span><\/dt><dd>Polish builds a panel listing the last ten notifications\.<\/dd>/);
  assert.doesNotMatch(item("q1"), /Cap lifted|ship score stays|Not answered/);
  assert.match(item("q2"), /holds the ship score at 6 while kept/);
  assert.match(item("q2"), /<dt>Add a menu button<\/dt><dd>A menu button opens the nav in a sheet\. <span class="answer__score">Cap lifted\.<\/span>/);
  assert.match(item("q2"), /Not answered yet: the projection counts it as kept\./);
  // The scores at the top come from the fixes and the capped calls.
  assert.match(html, /<p class="label">After this plan<\/p><p class="big"><b>8<\/b><span>design · 6 ship<\/span>/);
  assert.match(html, /Held at 6 by Top bar on a phone \(not answered yet, so counted as kept\)/);
  assert.match(html, /One question with a cap isn(?:'|&#39;)t answered yet/, "the capless one, unanswered or not, isn't counted");

  // At approval, an optional change the owner didn't name is declined: still unticked, still optional.
  const declined = reportDir({ ...KINDS_PLAN, changes: [...PLAN.changes, { ...EDGES, status: "declined" }], approved: "2026-11-21" });
  assert.equal((await plan(declined)).code, 0);
  const after = readFileSync(join(declined, "plan", "plan.html"), "utf8");
  const o1 = after.slice(after.indexOf('id="o1"'), after.indexOf("</article>", after.indexOf('id="o1"')));
  assert.match(o1, /<span class="tick" role="img" aria-label="Unticked"><\/span>.*<span class="status status--declined">Declined<\/span>/);
  assert.ok(after.indexOf('class="block group group--optional"') < after.indexOf('id="o1"') && after.indexOf('id="o1"') < after.indexOf('class="block group group--question"'), "in the Optional group");
  // An approved one is ticked; a declined fix isn't.
  const named = reportDir({ ...KINDS_PLAN, changes: [{ ...PLAN.changes[0], status: "declined" }, { ...EDGES, status: "approved" }] });
  assert.equal((await plan(named)).code, 0);
  const n = readFileSync(join(named, "plan", "plan.html"), "utf8");
  assert.match(n.slice(n.indexOf('id="o1"')), /^id="o1">\n<header class="item__head"><span class="tick tick--on"/);
  assert.match(n.slice(n.indexOf('id="c1"')), /^id="c1">\n<header class="item__head"><span class="tick" role="img" aria-label="Unticked">/);
});

test("the plan page with all three groups fits a phone, with --inline too, and logs no console errors", { timeout: 60000 }, async (t) => {
  const browser = await browserOrSkip(t);
  if (!browser) return;
  try {
    const dir = reportDir(KINDS_PLAN);
    assert.equal((await plan(dir)).code, 0);
    const inline = reportDir(KINDS_PLAN);
    assert.equal((await plan(inline, "--inline")).code, 0);
    for (const [folder, colorScheme] of [[dir, "light"], [dir, "dark"], [inline, "light"]]) {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme });
      const page = await context.newPage();
      const errors = [];
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      page.on("pageerror", (e) => errors.push(String(e)));
      page.on("requestfailed", (req) => errors.push(`${req.url()} failed`));
      await page.goto(pathToFileURL(join(folder, "plan", "plan.html")).href);
      const { scrollWidth, groups, markers } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        groups: [...document.querySelectorAll(".group__head")].map((h) => h.textContent),
        // The kind is the marker's shape: filled square, hollow square, dashed circle.
        markers: [...document.querySelectorAll(".group__head .mk")].map((m) => {
          const cs = getComputedStyle(m);
          return [cs.backgroundColor !== "rgba(0, 0, 0, 0)", cs.borderTopStyle, cs.borderTopLeftRadius];
        }),
      }));
      const where = `${colorScheme}${folder === inline ? ", inline" : ""}`;
      assert.deepEqual(errors, [], where);
      assert.ok(scrollWidth <= 390, `${where}: the page is ${scrollWidth}px wide`);
      assert.deepEqual(groups, ["Fixes · 2", "Optional · 1 · your taste", "Questions · 3"], where);
      assert.deepEqual(markers, [[true, "none", "3px"], [false, "solid", "3px"], [false, "dashed", "50%"]], where);
      await context.close();
    }
  } finally {
    await browser.close();
  }
});
