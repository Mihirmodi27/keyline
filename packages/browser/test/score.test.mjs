import { strict as assert } from "node:assert";
import { test } from "node:test";
import { render } from "../browse/report.mjs";
import { designScore, draftScore, ownerOf, scoreCaps } from "../browse/score.mjs";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { countsLine, runWalk } from "../browse/command.mjs";
import { newRun } from "../browse/findings.mjs";
import { draftScores } from "../audit.mjs";

const all = (n) => ({ type: n, color: n, layout: n, depth: n, motion: n, patterns: n });
const deadClick = { rule: "flow/dead-click", title: "Switch workspace does nothing", severity: "error" };
const contrast = { rule: "color/contrast", title: "Captions at 3.6:1", severity: "error" };

test("a dead click is the owner's call: it caps the ship score at 6 and leaves the design score alone", () => {
  assert.equal(draftScore(all(4), [deadClick]), 6);
  assert.equal(designScore(all(4), [deadClick]), 10);
  assert.deepEqual(scoreCaps(all(4), [deadClick]), [{ max: 6, owner: "call", why: "1 open error: broken for someone" }]);
});

test("a contrast error is polish's to lift, so it caps both scores", () => {
  assert.equal(draftScore(all(4), [contrast]), 6);
  assert.equal(designScore(all(4), [contrast]), 6);
  assert.equal(scoreCaps(all(4), [contrast])[0].owner, "polish");
});

test("a finding's own owner wins over its domain's", () => {
  assert.equal(ownerOf({ ...contrast, owner: "app" }), "app");
  assert.equal(ownerOf({ ...deadClick, owner: "polish" }), "polish");
  assert.equal(ownerOf({ ...contrast, owner: "nobody" }), "polish", "an owner Keyline doesn't know falls back to the domain's");
  assert.equal(ownerOf({ rule: "runtime/console-error", title: "x" }), "call");
  // A page behind sign-in, with no test account: the ship score waits on a running app, the design score doesn't.
  const behindSignIn = { ...contrast, owner: "app" };
  assert.equal(draftScore(all(4), [behindSignIn]), 6);
  assert.equal(designScore(all(4), [behindSignIn]), 10);
  assert.equal(designScore(all(4), [{ ...deadClick, owner: "polish" }]), 6);
});

test("a call answered keep stays open and caps the ship score, kept by your choice; a dismissed one caps nothing", () => {
  const kept = { ...deadClick, status: "accepted" };
  const caps = scoreCaps(all(4), [kept]);
  assert.deepEqual(caps, [{ max: 6, owner: "call", why: "1 error kept by your choice: broken for someone" }]);
  assert.equal(draftScore(all(4), [kept]), 6);
  assert.equal(designScore(all(4), [kept]), 10);
  // Kept and open apart, so the report says which is which.
  assert.deepEqual(
    scoreCaps(all(4), [kept, deadClick, contrast]).map((c) => [c.owner, c.why]),
    [
      ["polish", "1 open error: broken for someone"],
      ["call", "1 open error: broken for someone"],
      ["call", "1 error kept by your choice: broken for someone"],
    ],
  );
  // Keeping a contrast error doesn't make it the owner's call: it still holds the design score.
  const keptContrast = { ...contrast, status: "accepted" };
  assert.deepEqual(scoreCaps(all(4), [keptContrast]), [{ max: 6, owner: "polish", why: "1 error kept by your choice: broken for someone" }]);
  assert.equal(designScore(all(4), [keptContrast]), 6);
  const dismissed = { ...deadClick, status: "dismissed" };
  assert.deepEqual(scoreCaps(all(4), [dismissed]), []);
  assert.equal(draftScore(all(4), [dismissed]), 10);
});

test("the domain scores' caps are polish's: a weak domain holds both scores", () => {
  const caps = scoreCaps({ ...all(4), layout: 1 }, [deadClick]);
  assert.deepEqual(caps.map((c) => [c.max, c.owner]), [[5, "polish"], [6, "call"]]);
  assert.equal(designScore({ ...all(4), layout: 1 }, [deadClick]), 5);
});

test("a domain at 2 caps a run over more than one page only: one screen isn't the whole product", () => {
  const scores = { ...all(4), type: 2, color: 2 };
  const felt = (caps) => caps.filter((c) => /a law a reader feels is broken in/.test(c.why));
  assert.deepEqual(felt(scoreCaps(scores, [], { pages: 2 })), [{ max: 7, owner: "polish", why: "a law a reader feels is broken in type, colour" }]);
  assert.deepEqual(felt(scoreCaps(scores, [], { pages: 1 })), []);
  assert.equal(draftScore(scores, [], { pages: 1 }), 8.5, "2 + 2 × 20/6, to the half point, and no cap");
  assert.equal(draftScore(scores, [], { pages: 3 }), 7);
  assert.equal(designScore(scores, [], { pages: 1 }), draftScore(scores, [], { pages: 1 }));
  // A domain at 1 still caps one screen: it isn't working as a system anywhere.
  assert.deepEqual(scoreCaps({ ...all(4), type: 1 }, [], { pages: 1 }).map((c) => c.max), [5]);
  // The report draws its caps the same way, from the pages the run covers.
  const run = { version: 1, kind: "audit", title: "T", finished: "2026-11-21T10:00:00.000Z", scores, score: 8.5, designScore: 8.5, findings: [] };
  assert.doesNotMatch(render({ ...run, pages: [{ route: "/", shots: {} }] }), /a law a reader feels is broken in/);
  assert.match(render({ ...run, pages: [{ route: "/", shots: {} }, { route: "/a", shots: {} }] }), /At most 7: a law a reader feels is broken in type, colour/);
});

const base = { version: 1, kind: "audit", title: "T", pages: [], finished: "2026-11-21T10:00:00.000Z", scores: all(4), scoresDraft: true };

test("the report shows the design score and the ship score, each cap with who can lift it", () => {
  const findings = [
    { id: "f1", ...deadClick, domain: "flow", status: "open" },
    { id: "f2", rule: "flow/broken-link", title: "Upgrade goes to #", severity: "error", domain: "flow", status: "accepted" },
    { id: "f3", ...contrast, severity: "warning", domain: "color", status: "open" },
    { id: "f4", rule: "patterns/sign-in", title: "Settings is behind sign-in", severity: "warning", domain: "patterns", owner: "app", status: "open" },
  ];
  const html = render({ ...base, score: 6, designScore: 7, history: [5], designHistory: [6], findings });
  assert.match(html, /<h2>Scores <small class="draft">/);
  assert.match(html, /Design score<\/p><p class="headline__score"><b>7<\/b>/);
  assert.match(html, /Ship score<\/p><p class="headline__score"><b>6<\/b>/);
  assert.match(html, /rounds 6 → 7/, "the design trail");
  assert.match(html, /rounds 5 → 6/, "the ship trail");
  assert.match(html, /<span class="owner owner--call">Needs your call<\/span> At most 6: 1 open error/);
  assert.match(html, /<span class="owner owner--call">Needs your call<\/span> At most 6: 1 error kept by your choice/);
  assert.match(html, /<span class="owner owner--polish">Polish can lift<\/span> At most 7: 1 open warning/);
  assert.match(html, /<span class="owner owner--app">Needs a running app<\/span> At most 7/);
  assert.ok(html.indexOf("Design score") < html.indexOf("By area"), "both scores sit above the domain table");
  assert.doesNotMatch(html, /settled above/i);
  // The design score settled above a cap polish can lift says so; the call's cap doesn't hold it.
  const over = render({ ...base, score: 6, designScore: 8, findings: [findings[0], findings[2]] });
  assert.match(over, /The design score is settled above what the evidence allows: at most 7 while 1 open warning/);
  assert.doesNotMatch(over, /The ship score is settled/);
});

test("a report from a runner without the design score shows the ship score alone, as before", () => {
  const html = render({ ...base, score: 6, history: [5], findings: [{ id: "f1", ...deadClick, domain: "flow", status: "open" }] });
  assert.match(html, /<h2>Score <small class="draft">/);
  assert.match(html, /<b>6<\/b><span>\/10<\/span>/);
  assert.match(html, /Works, but a reader feels the faults · the bar is 8 · <span class="headline__trail">rounds 5 → 6<\/span>/);
  assert.match(html, /At most 6: 1 open error/);
  assert.doesNotMatch(html, /Design score|Ship score|class="headline__pair"/);
});

test("only fixes cap: an optional finding and a question hold no score, whatever their severity or owner", () => {
  const optional = { ...contrast, kind: "optional", title: "Field edges at 1.47:1" };
  const question = { ...deadClick, kind: "question", owner: "call" };
  assert.deepEqual(scoreCaps(all(4), [optional, question]), []);
  assert.equal(draftScore(all(4), [optional, question]), 10);
  assert.equal(designScore(all(4), [optional, question]), 10);
  // Kept by choice changes nothing: a question still caps nothing.
  assert.deepEqual(scoreCaps(all(4), [{ ...question, status: "accepted" }]), []);
  // A finding from before kinds, or one whose kind names the run it came from, is a fix, as it always was.
  for (const kind of [undefined, "fix", "smoke", "audit", "check"]) assert.equal(draftScore(all(4), [{ ...deadClick, kind }]), 6, String(kind));
  // Beside a fix, only the fix caps.
  assert.deepEqual(scoreCaps(all(4), [optional, question, deadClick]), [{ max: 6, owner: "call", why: "1 open error: broken for someone" }]);
});

test("an optional finding and a question don't count in the domain scores", () => {
  const optional = { ...contrast, domain: "color", kind: "optional", status: "open" };
  assert.equal(draftScores([optional]).color, 4);
  assert.equal(draftScores([{ ...optional, kind: "question" }]).color, 4);
  assert.equal(draftScores([{ ...optional, kind: undefined }]).color, 3, "the same finding as a fix marks colour down");
});

test("the report marks each finding Fix, Optional or Question, and counts only the fixes in its totals", () => {
  const findings = [
    { id: "f1", ...contrast, domain: "color", status: "open" },
    { id: "f2", ...contrast, title: "Field edges at 1.47:1", severity: "warning", domain: "color", kind: "optional", status: "open" },
    { id: "f3", ...deadClick, domain: "flow", kind: "question", status: "open" },
    { id: "f4", ...deadClick, title: "Notifications bell does nothing", domain: "flow", kind: "question", status: "open" },
  ];
  const html = render({ ...base, score: 6, designScore: 6, findings });
  const card = (id) => html.slice(html.indexOf(`id="${id}"`), html.indexOf("</article>", html.indexOf(`id="${id}"`)));
  assert.match(card("f1"), /<span class="kind kind--fix"><span class="mk mk--fix" aria-hidden="true"><\/span>Fix<\/span>/);
  assert.match(card("f2"), /<span class="kind kind--optional"><span class="mk mk--optional" aria-hidden="true"><\/span>Optional<\/span>/);
  assert.match(card("f3"), /<span class="kind kind--question"><span class="mk mk--question" aria-hidden="true"><\/span>Question<\/span>/);
  assert.match(html, /data-kind="question"/);
  // One error and no warnings among the fixes; the optional finding and the two questions are named beside them.
  assert.match(html, /<li><b>1<\/b><span>Errors<\/span><\/li><li><b>0<\/b><span>Warnings<\/span><\/li><li><b>0<\/b><span>Notes<\/span><\/li><li class="totals__aside"><b>1<\/b><span>Optional<\/span><\/li><li class="totals__aside"><b>2<\/b><span>Questions<\/span><\/li><\/ul>/);
  assert.match(html, /<select name="kind" aria-label="Kind">/);
  // Only the fix caps.
  assert.match(html, /At most 6: 1 open error/);
  assert.doesNotMatch(html, /open warning|2 open errors/);

  // A run without kinds reads as before: every finding a fix, and nothing beside the totals.
  const plain = render({ ...base, score: 6, findings: [findings[0]] });
  assert.match(plain, /<li><b>0<\/b><span>Notes<\/span><\/li><\/ul>/);
  assert.doesNotMatch(plain, /class="totals__aside"|<select name="kind"/);
});

test("the counts line counts the fixes; optional findings and questions are named after them", () => {
  const run = { pages: [{ route: "/" }], findings: [{ ...deadClick, kind: "question" }, { ...contrast, kind: "optional" }, { ...contrast, severity: "warning" }] };
  assert.equal(countsLine(run), "1 page · 0 errors · 1 warning · 0 notes · 1 optional · 1 question");
  assert.equal(countsLine({ ...run, findings: [deadClick] }), "1 page · 1 error · 0 warnings · 0 notes");
});

test("a run whose only errors are questions exits 0; a fix error still fails it", async () => {
  const walkOnce = async (findings) => {
    const out = mkdtempSync(join(tmpdir(), "keyline-exit-"));
    const { log } = console;
    console.log = () => {};
    try {
      return await runWalk("smoke", { base: "http://localhost:1", out }, { usage: "", walk: async () => ({ ...newRun({ kind: "smoke" }), findings }) });
    } finally {
      console.log = log;
    }
  };
  assert.equal(await walkOnce([{ ...deadClick, kind: "question" }, { ...contrast, kind: "optional" }]), 0);
  assert.equal(await walkOnce([{ ...deadClick, kind: "question" }, { ...deadClick, title: "A second Save does nothing" }]), 1);
});
