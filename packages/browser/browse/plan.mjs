/**
 * The plan page: what polish (or a domain command) proposes before it changes
 * anything, for the product's owner to approve in the chat. The agent writes
 * `plan/plan.json` in the report folder; this checks it and renders
 * `plan/plan.html` beside it, as `keyline report` renders index.html: no
 * browser, no network, one static page that opens from disk.
 *
 *   keyline plan [DIR] [--inline]      DIR defaults to keyline-report
 *
 * Each sample screen is cropped to its box and enlarged to fill the page's
 * column, one per row. With --inline, the crop is cut out of the shot here and
 * embedded in the page as a data URI, so plan.html stands alone: published as
 * an artifact, or attached on its own. Without it, the page points at the
 * shots beside it.
 *
 * plan.json:
 *
 *   {
 *     "version": 1,
 *     "kind": "plan",
 *     "title": "Overview", "target": "/", "base": "http://localhost:4321",
 *     "now":   { "design": 5, "ship": 5 },       // the scores the critique settled
 *     "after": { "design": 8, "ship": 8 },       // what the plan reaches, with the calls as answered
 *     "changes": [ Change ],
 *     "calls": [ Call ],
 *     "approved": null | ISO date                // set when the owner approves
 *   }
 *
 * The page lists them in three groups, each item marked by its kind's shape:
 *
 *   Fixes       the changes of kind "fix", ranked by points, ticked: in the plan
 *               unless declined. A filled square
 *   Optional    the changes of kind "optional", unticked unless approved: the
 *               design's taste, offered with why it's a choice. A hollow square
 *   Questions   the calls, each with what its answers do. A dashed circle
 *
 * A Change, one thing polish would do:
 *
 *   id, title       "c1", "One readable quiet tier"
 *   kind            "fix" (the default) | "optional". A fix is what a reader
 *                   needs: approved with the plan unless the owner says no. An
 *                   optional change depends on the design's theme or taste: it
 *                   never moves a score, so its `points` are 0 and it has no
 *                   `lifts`, and it's made only when the owner names it
 *   law             the law it answers, by id: "color.contrast-holds-on-the-worst-ground"
 *   points          what it adds to the score: 1, 0.5. A change worth 0 that
 *                   a cap still needs says so with `lifts`: the page shows
 *                   "Needed for cap 7" in place of "+0"
 *   detail          what changes, and where
 *   status          "proposed" | "approved" | "declined" | "done". An optional
 *                   change may leave it out: it's "proposed"
 *   why             an optional change's: why it's a choice, not a fix
 *   standard        optional, a plain string: a standard the choice is made
 *                   knowing, "WCAG 1.4.11: 3:1 for control boundaries"
 *   domain, lifts, evidence, files
 *                   optional: "color", "cap 6", "3.55:1 → 4.91:1", ["styles.css"]
 *   before, after   optional sample screens: { shot, box }. `shot` is a path
 *                   relative to plan.json (the critique's own ../shots/…, and
 *                   after/shots/…, from `keyline capture --out <report>/plan/after`
 *                   run on a scratch copy of the project); `box`
 *                   { x, y, w, h } crops it to the change, in CSS pixels, as
 *                   the report crops a finding
 *   visible         optional: false when nothing a reader sees changes (a
 *                   token rename, a fallback). The page says so, and the
 *                   change has no `before` or `after`
 *
 * A Call, what only the owner can decide, such as a control that does nothing:
 *
 *   id, title       "k1", "Switch workspace"
 *   kind            optional: "question". A question may leave out its `cap`
 *                   (or set it null): content or a feature only the owner can
 *                   decide, such as the only place a feature lives or a link
 *                   to a page that doesn't exist yet, with no score effect
 *                   either way. A question with a cap is one only the owner
 *                   can choose how to fix, and holds the score as any call does
 *   why             what's wrong: "Button does nothing; broken before polish ran"
 *   cap             the ship score it holds the page to while kept: 6
 *   findings        the findings it answers, by id: ["f12"]
 *   options         the answers it offers, each { id, label, does, lifts }:
 *                   `does` says what polish does for it, `lifts` whether it
 *                   lifts the cap (true) or holds it (false). Ids unique within
 *                   the call. A question with no cap must list them, at least
 *                   one, and they leave out `lifts`: there's no cap to lift.
 *                   A call with a cap that leaves them out offers three
 *   answer          null (not yet), or one of its options' ids: by default
 *                   "wire", "honest" (both lift the cap) or "keep" (holds it)
 *
 * The projected ship score is `after.ship`, held under the cap of every call
 * not yet answered, or answered with an option that doesn't lift its cap: a
 * call left null counts as kept. An optional change and a question with no
 * cap change nothing in it.
 */
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, relative, resolve } from "node:path";
import { cropPng, pngSize } from "./png.mjs";
import { MARKER_STYLE, PAGE_STYLE, SHOT_STYLE, crop, esc, marker, shotFigure } from "./report.mjs";

export const CHANGE_STATUSES = ["proposed", "approved", "declined", "done"];

/** The kinds a change is: a fix, the default, or optional, the design's taste. */
export const CHANGE_KINDS = ["fix", "optional"];

/** A change's kind: "optional" when it says so, "fix" otherwise. */
export const changeKind = (c) => (c.kind === "optional" ? "optional" : "fix");

/** Whether a call has a cap: a question may have none, and then has no score effect. */
export const hasCap = (k) => k.cap != null;

/**
 * Whether a change is ticked on the page: a fix is in the plan unless it's
 * declined; an optional change only once it's approved (or done). The
 * approval step treats an unticked change as not approved.
 */
export const ticked = (c) => (changeKind(c) === "fix" ? c.status !== "declined" : c.status === "approved" || c.status === "done");

/** The three answers a call offers unless it names its own `options`: what polish does for each, and whether it lifts the call's cap. */
export const ANSWERS = [
  { id: "wire", label: "Wire it", does: "Polish builds the smallest real behaviour: a link to a page that exists, a menu from data the page has.", lifts: true },
  { id: "honest", label: "Make it honest", does: "Polish removes the control, or disables it and says why: a design fix, under `patterns.form-keeps-its-promise`.", lifts: true },
  { id: "keep", label: "Keep it", does: "Polish leaves it, and records your decision with its date.", lifts: false },
];

/** The answers a call offers: its own, or the three. */
export const optionsOf = (k) => k.options ?? ANSWERS;

/** Whether a call holds its cap: it has one, and isn't answered yet or is answered with an option that doesn't lift it. */
export const holdsCap = (k) => hasCap(k) && (k.answer == null || optionsOf(k).find((o) => o.id === k.answer)?.lifts === false);

/** The instruction the page ends on: approval happens in the chat, never on the page. */
export const ASK = "Approve, choose changes, or send back: answer in the chat.";

/** Why a plan can't be rendered: the file, and every problem with it, each naming its field. */
export class PlanError extends Error {
  constructor(file, problems) {
    super(`${file}${problems.length === 1 ? `: ${problems[0]}` : `:\n${problems.map((p) => `  - ${p}`).join("\n")}`}`);
    this.name = "PlanError";
    this.file = file;
    this.problems = problems;
  }
}

const fmt = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1));
const show = (v) => (v === undefined ? "nothing" : JSON.stringify(v));
const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const isText = (v) => typeof v === "string" && v.trim() !== "";
const isScore = (v) => typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 10;
const isBox = (b) => isObject(b) && ["x", "y", "w", "h"].every((k) => typeof b[k] === "number" && Number.isFinite(b[k])) && b.w > 0 && b.h > 0;

/**
 * Every way `plan` breaks the format above, as sentences that name the field
 * and the change or call: `change c2: points must be a number of 0 or more,
 * got "1"`. Empty when it holds. Fields the format doesn't name are left alone.
 */
export function planProblems(plan) {
  if (!isObject(plan)) return [`the plan must be a JSON object, got ${show(plan)}`];
  const problems = [];
  const say = (where, field, rule) => problems.push(`${where ? `${where}: ` : ""}${field ? `${field} ` : ""}${rule}`);

  if (plan.version !== 1) say("", "version", `must be 1, got ${show(plan.version)}`);
  if (plan.kind !== "plan") say("", "kind", `must be "plan", got ${show(plan.kind)}`);
  if (!isText(plan.title)) say("", "title", "must be a non-empty string");
  for (const key of ["target", "base"]) if (plan[key] != null && typeof plan[key] !== "string") say("", key, `must be a string when given, got ${show(plan[key])}`);
  for (const key of ["now", "after"]) {
    const s = plan[key];
    if (!isObject(s)) {
      say("", key, `must be { "design": n, "ship": n }, each a score from 0 to 10, got ${show(s)}`);
      continue;
    }
    for (const which of ["design", "ship"]) if (!isScore(s[which])) say("", `${key}.${which}`, `must be a number from 0 to 10, got ${show(s[which])}`);
    // The ship score is the same draft under every cap the design score has, and more.
    if (isScore(s.design) && isScore(s.ship) && s.ship > s.design) say("", `${key}.ship`, `can't be above ${key}.design (${s.ship} > ${s.design}): the ship score is held under every cap the design score is`);
  }

  // Ids are one namespace, so the chat can name any item on the page by its id alone.
  const seen = new Map();
  const items = (list, noun) => {
    if (!Array.isArray(plan[list])) {
      say("", list, `must be a list, [] when there are none, got ${show(plan[list])}`);
      return [];
    }
    return plan[list].map((item, i) => {
      const where = isObject(item) && isText(item.id) ? `${noun} ${item.id}` : `${list}[${i}]`;
      if (!isObject(item)) say(where, "", `must be an object, got ${show(item)}`);
      else if (!isText(item.id)) say(where, "id", "must be a non-empty string");
      else if (seen.has(item.id)) say(`${where} (${list}[${i}])`, "id", `is already used by ${seen.get(item.id)}: ids must be unique across changes and calls`);
      else seen.set(item.id, `${noun} ${item.id}`);
      return [isObject(item) ? item : null, where];
    });
  };

  for (const [c, where] of items("changes", "change")) {
    if (!c) continue;
    if (c.kind != null && !CHANGE_KINDS.includes(c.kind)) say(where, "kind", `must be "fix" or "optional" when given, got ${show(c.kind)}`);
    const optional = c.kind === "optional";
    for (const field of ["title", "law", "detail"]) if (!isText(c[field])) say(where, field, "must be a non-empty string");
    if (typeof c.points !== "number" || !Number.isFinite(c.points) || c.points < 0) say(where, "points", `must be a number of 0 or more, got ${show(c.points)}`);
    // An optional change is "proposed" until the owner names it.
    if (!(optional && c.status == null) && !CHANGE_STATUSES.includes(c.status)) say(where, "status", `must be one of ${CHANGE_STATUSES.join(", ")}, got ${show(c.status)}`);
    for (const field of ["domain", "lifts", "evidence", "why", "standard"]) if (c[field] != null && typeof c[field] !== "string") say(where, field, `must be a string when given, got ${show(c[field])}`);
    // Taste never moves a score: no points, no cap to lift, and a reason it's a choice.
    if (optional) {
      if (!isText(c.why)) say(where, "why", "must say why it's a choice, a non-empty string: an optional change is offered, not needed");
      if (typeof c.points === "number" && c.points !== 0) say(where, "points", `must be 0: an optional change never moves a score, got ${show(c.points)}`);
      if (c.lifts != null) say(where, "lifts", `must be left out: an optional change never lifts a cap, got ${show(c.lifts)}`);
    }
    if (c.files != null && !(Array.isArray(c.files) && c.files.every(isText))) say(where, "files", `must be a list of paths when given, got ${show(c.files)}`);
    if (c.visible != null && typeof c.visible !== "boolean") say(where, "visible", `must be true or false when given, got ${show(c.visible)}`);
    for (const side of ["before", "after"]) {
      const s = c[side];
      if (s == null) continue;
      if (c.visible === false) say(where, side, "must be left out when visible is false: nothing a reader sees changes, so there's no screen to show");
      else if (!isObject(s)) say(where, side, `must be { "shot": path, "box": { x, y, w, h } } when given, got ${show(s)}`);
      else {
        if (!isText(s.shot)) say(where, `${side}.shot`, "must be the path of a screenshot, relative to plan.json");
        if (s.box != null && !isBox(s.box)) say(where, `${side}.box`, `must be { x, y, w, h } in the shot's CSS pixels, w and h above 0, got ${show(s.box)}`);
      }
    }
  }

  for (const [k, where] of items("calls", "call")) {
    if (!k) continue;
    if (!isText(k.title)) say(where, "title", "must be a non-empty string");
    if (k.kind != null && k.kind !== "question") say(where, "kind", `must be "question" when given, got ${show(k.kind)}`);
    if (k.why != null && typeof k.why !== "string") say(where, "why", `must be a string when given, got ${show(k.why)}`);
    // Only a question may have no cap: then it has no score effect, and says what each answer does instead.
    const capless = k.kind === "question" && !hasCap(k);
    if (!capless && !isScore(k.cap)) {
      const rule = hasCap(k) ? "a number from 0 to 10" : `a number from 0 to 10; only a question (kind "question") may leave it out`;
      say(where, "cap", `must be the ship score it holds while kept, ${rule}, got ${show(k.cap)}`);
    }
    if (k.findings != null && !(Array.isArray(k.findings) && k.findings.every(isText))) say(where, "findings", `must be a list of finding ids when given, got ${show(k.findings)}`);
    if (capless && k.options == null) say(where, "options", `must list the answers a question with no cap offers, at least one { "id", "label", "does" }: the three defaults are about a cap`);
    else if (k.options != null) optionProblems(k.options, (field, rule) => say(where, field, rule), { capless });
    // The answer is one the call offers: its own options when it lists them, the three otherwise.
    const offered = [...new Set((Array.isArray(k.options) ? k.options : ANSWERS).filter((o) => isObject(o) && isText(o.id)).map((o) => o.id))];
    if (k.answer != null && !offered.includes(k.answer)) say(where, "answer", `must be ${["null", ...offered.map((id) => JSON.stringify(id))].join(", ")}, got ${show(k.answer)}`);
  }

  if (plan.approved != null && !(typeof plan.approved === "string" && !Number.isNaN(Date.parse(plan.approved)))) say("", "approved", `must be null, or the ISO date it was approved (2026-11-21), got ${show(plan.approved)}`);
  return problems;
}

/**
 * What's wrong with a call's own `options`, each said through `say(field, rule)`.
 * A `capless` question's options leave out `lifts`, with no cap to lift; one
 * given anyway is true or false.
 */
function optionProblems(options, say, { capless = false } = {}) {
  const shape = capless ? `{ "id", "label", "does" }` : `{ "id", "label", "does", "lifts" }`;
  if (!Array.isArray(options) || !options.length) {
    say("options", `must be a list of ${shape} when given, at least one, got ${show(options)}`);
    return;
  }
  const ids = new Map();
  options.forEach((o, i) => {
    const at = `options[${i}]`;
    if (!isObject(o)) {
      say(at, `must be ${shape}, got ${show(o)}`);
      return;
    }
    if (!isText(o.id)) say(`${at}.id`, "must be a non-empty string");
    else if (ids.has(o.id)) say(`${at}.id`, `${JSON.stringify(o.id)} is already used by options[${ids.get(o.id)}]: option ids must be unique within a call`);
    else ids.set(o.id, i);
    if (!isText(o.label)) say(`${at}.label`, "must be a non-empty string");
    if (!isText(o.does)) say(`${at}.does`, "must say what polish does for this answer, a non-empty string");
    if (!(capless && o.lifts === undefined) && typeof o.lifts !== "boolean") say(`${at}.lifts`, `must be true (the answer lifts the cap) or false (it holds it), got ${show(o.lifts)}`);
  });
}

/** Read and check `dir/plan/plan.json`. Throws a PlanError when it's missing, isn't JSON, or breaks the format. */
export function readPlan(dir) {
  const file = join(dir, "plan", "plan.json");
  if (!existsSync(file)) throw new PlanError(file, ["no plan here: the plan step writes plan/plan.json in the report folder first"]);
  let plan;
  try {
    plan = JSON.parse(readFileSync(file, "utf8"));
  } catch (err) {
    throw new PlanError(file, [`isn't JSON: ${err.message}`]);
  }
  const problems = planProblems(plan);
  if (problems.length) throw new PlanError(file, problems);
  return plan;
}

/** The fixes, most points first; fixes worth the same keep the plan's order. Optional changes aren't ranked: they move no score. */
export const rankChanges = (changes) => changes.filter((c) => changeKind(c) === "fix").sort((a, b) => b.points - a.points);

/**
 * The ship score the plan reaches: `after.ship`, held under the cap of every
 * call that holds it (holdsCap: an unanswered call counts as kept; a question
 * with no cap holds nothing). `held` are the calls that hold it lower than
 * `after.ship` would be without them. Optional changes play no part.
 */
export function projectShip(plan) {
  const held = plan.calls.filter((k) => holdsCap(k) && k.cap < plan.after.ship);
  return { ship: Math.min(plan.after.ship, ...held.map((k) => k.cap)), held };
}

/**
 * The narrowest crop of a sample screen, and the margin kept around its box,
 * in shot pixels. Each sample fills the page's column, one per row, so the
 * crop's width decides how large the change reads: a phone's width shows on a
 * phone at its own size, and in the 832px desktop column at about twice, large
 * enough to see a caption's colour change.
 */
const SAMPLE_CROP = 390;
const SAMPLE_PAD = 32;
const SAMPLE = { minWidth: SAMPLE_CROP, pad: SAMPLE_PAD, fill: true };

/** A plan.html with its screens embedded past this is too big to publish or attach comfortably: --inline warns. */
export const INLINE_LIMIT = 5 * 1024 * 1024;

const MEDIA_TYPES = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp" };
const dataUri = (bytes, type) => `data:${type};base64,${bytes.toString("base64")}`;

/**
 * A shot embedded as a data URI: only the region the page shows, cut out of
 * the PNG (png.mjs), with the box outlined where it falls in that region. A
 * shot that can't be cut (not a PNG png.mjs decodes, or with no box) goes in
 * whole, cropped on the page as without --inline, and is named in `whole`.
 */
function embedded(file, size, box, whole) {
  const bytes = readFileSync(file);
  if (size && box) {
    const c = crop(box, size, SAMPLE_CROP, SAMPLE_PAD);
    const region = { x: Math.floor(c.x), y: Math.floor(c.y), w: Math.floor(c.w), h: Math.floor(c.h) };
    const cut = cropPng(bytes, region);
    if (cut) return shotFigure({ path: dataUri(cut, "image/png"), width: region.w, height: region.h }, { ...box, x: box.x - region.x, y: box.y - region.y }, { ...SAMPLE, link: false });
  }
  whole.push(file);
  return shotFigure({ path: dataUri(bytes, MEDIA_TYPES[extname(file).toLowerCase()] ?? "application/octet-stream"), ...size }, box, { ...SAMPLE, link: false });
}

/**
 * One side of a change's pair, cropped to its box as the report crops a
 * finding (report.mjs's shotFigure), from the file beside the page or, with
 * `screens.inline`, embedded. A screen that isn't there yet, in plan.json or
 * on disk, is a placeholder that says so, never a broken image.
 */
function sample(side, label, screens) {
  const file = side?.shot && resolve(screens.dir, side.shot);
  const caption = `<figcaption>${esc(label)}</figcaption>`;
  if (!file || !existsSync(file) || !statSync(file).isFile()) {
    return `<figure class="sample"><div class="sample__none">No sample screen yet</div>${caption}</figure>`;
  }
  const size = pngSize(file);
  // A shot whose size can't be read can't be cropped: shown whole.
  const box = size ? side.box : null;
  const shown = screens.inline ? embedded(file, size, box, screens.whole) : shotFigure({ path: side.shot, ...size }, box, SAMPLE);
  return `<figure class="sample">${shown}${caption}</figure>`;
}

const STATUS_WORDS = { proposed: "Proposed", approved: "Approved", declined: "Declined", done: "Done" };

/** Before and after, one per row; a change nothing visible marks says so; one without its screens yet, that they're to come. */
function samples(c, screens) {
  if (c.visible === false) return `<p class="item__invisible">Nothing visible changes</p>`;
  if (!c.before && !c.after) return `<p class="sample__none sample__none--both">No sample screen yet</p>`;
  return `<div class="pair">${sample(c.before, "Before", screens)}${sample(c.after, "After", screens)}</div>`;
}

/** A change's tick: drawn, not a control, since the page is static and approval happens in the chat. */
const tick = (c) => (ticked(c) ? `<span class="tick tick--on" role="img" aria-label="Ticked"></span>` : `<span class="tick" role="img" aria-label="Unticked"></span>`);

/**
 * A change: a fix with its rank and points, or an optional change with why
 * it's a choice, the standard it's made knowing, and no score effect. Both
 * with their before-and-after screens.
 */
function changeItem(c, rank, screens) {
  const optional = changeKind(c) === "optional";
  const status = c.status ?? "proposed";
  // A change worth no points that a cap still needs says which, rather than "+0".
  const needed = c.points === 0 && c.lifts;
  const effect = optional ? ["No score effect"] : [needed ? `Needed for ${c.lifts}` : `+${fmt(c.points)}`, !needed && c.lifts && `lifts ${c.lifts}`];
  const meta = [...effect, c.law].filter(Boolean);
  const files = c.files?.length ? `<p class="item__files">${c.files.map((f) => `<code>${esc(f)}</code>`).join(" ")}</p>` : "";
  return `<article class="item" id="${esc(c.id)}">
<header class="item__head">${tick(c)}${optional ? "" : `<span class="item__rank">${rank}</span>`}<h3 class="item__title">${esc(c.title)}</h3><span class="status status--${esc(status)}">${STATUS_WORDS[status]}</span></header>
<p class="item__meta">${meta.map((m) => `<span>${esc(m)}</span>`).join("")}<code>${esc(c.id)}</code></p>
<p class="item__detail">${esc(c.detail)}</p>
${optional ? `<p class="item__choice"><span>Why it's a choice:</span> ${esc(c.why)}</p>` : ""}
${c.standard ? `<p class="item__evidence"><span>Standard</span> ${esc(c.standard)}</p>` : ""}
${c.evidence ? `<p class="item__evidence"><span>Measured</span> ${esc(c.evidence)}</p>` : ""}
${samples(c, screens)}
${files}</article>`;
}

/** What an answer does to the ship score: nothing for a call with no cap. */
const outcome = (o, k) => (!hasCap(k) ? "" : o.lifts ? "Cap lifted." : `The ship score stays at ${fmt(k.cap)} at most, named “by your choice”.`);

/** A call: its cap or no score effect, what each of its answers does, and the answer given. `standalone` pages don't link to the report beside them. */
function callItem(k, { standalone }) {
  const answers = optionsOf(k)
    .map((o) => {
      const chosen = k.answer === o.id;
      const score = outcome(o, k);
      return `<div class="answer${chosen ? " answer--chosen" : ""}"><dt>${esc(o.label)}${chosen ? ` <span class="answer__mark">Your answer</span>` : ""}</dt><dd>${esc(o.does)}${score ? ` <span class="answer__score">${esc(score)}</span>` : ""}</dd></div>`;
    })
    .join("");
  const finding = (id) => (standalone ? `<code>${esc(id)}</code>` : `<a href="../index.html#${esc(id)}"><code>${esc(id)}</code></a>`);
  const findings = k.findings?.length ? `<p class="item__files">Findings ${k.findings.map(finding).join(" ")}</p>` : "";
  const pending = hasCap(k) ? "Not answered yet: the projection counts it as kept." : "Not answered yet.";
  return `<article class="item" id="${esc(k.id)}">
<header class="item__head"><h3 class="item__title">${esc(k.title)}</h3><span class="item__cap">${hasCap(k) ? `holds the ship score at ${fmt(k.cap)} while kept` : "No score effect"}</span></header>
${k.why ? `<p class="item__detail">${esc(k.why)}</p>` : ""}
<dl class="answers">${answers}</dl>
${k.answer == null ? `<p class="item__pending">${pending}</p>` : ""}
${findings}</article>`;
}

/** Why the projection is what it is, in a sentence. */
function projectionWhy(plan, { ship, held }) {
  if (held.length) {
    const named = held.map((k) => `${k.title} (${k.answer == null ? "not answered yet, so counted as kept" : "kept by your choice"})`);
    return `Held at ${fmt(ship)} by ${named.join(", ")}. The report will say so.`;
  }
  if (ship < plan.after.design) return "Your answers lift their questions' caps; caps outside them hold it under the design score.";
  return "Every cap is lifted, so the design score is the limit.";
}

/** An ISO date as a reader says it, by the date written: `2026-11-21` is 21 Nov 2026 in every time zone. */
const day = (iso) => new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-GB", { dateStyle: "medium", timeZone: "UTC" });

const STYLE = `${PAGE_STYLE}${SHOT_STYLE}${MARKER_STYLE}
.lede code{overflow-wrap:anywhere}
.group__head{display:flex;align-items:center;gap:8px}
.group__count{color:var(--faint);font-weight:400}
.tick{flex:none;align-self:center;display:inline-grid;place-items:center;width:14px;height:14px;border-radius:4px;border:1px solid var(--faint)}
.tick--on{background:var(--fg);border-color:var(--fg)}
.tick--on::after{content:"";width:6px;height:3px;border-left:1.5px solid var(--bg);border-bottom:1.5px solid var(--bg);transform:rotate(-45deg) translate(1px,-1px)}
.item__choice{margin:8px 0 0;max-width:68ch;font-size:14px}
.item__choice span{color:var(--faint)}
.now{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));margin-top:32px}
.now>div{min-width:0;padding-right:24px}
.now>div+div{padding:0 0 0 24px;border-left:.5px solid var(--line)}
.label{margin:0 0 8px;font-size:13px;color:var(--faint)}
.big{margin:0;display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 8px}
.big b{font-size:40px;font-weight:500;letter-spacing:-.03em;line-height:1;font-variant-numeric:tabular-nums}
.big span{font-size:15px;color:var(--faint);font-variant-numeric:tabular-nums}
.why{margin:8px 0 0;max-width:46ch;font-size:14px;color:var(--muted)}
.intro{margin:-4px 0 0;font-size:14px;color:var(--muted)}
.item{padding:24px 0;border-top:.5px solid var(--line)}
.intro+.item{margin-top:16px}
.item__head{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline}
.item__rank{font-size:13px;color:var(--faint);font-variant-numeric:tabular-nums}
.item__title{margin:0;font-size:16px;font-weight:500;letter-spacing:-.01em}
.item__cap{font-size:13px;color:var(--faint)}
.status{flex:none;font-size:12px;padding:1px 8px;border-radius:999px;border:.5px solid var(--line);color:var(--muted)}
.status--approved,.status--done{color:var(--info);background:var(--info-bg);border-color:transparent}
.item__meta{display:flex;flex-wrap:wrap;gap:4px 14px;margin:6px 0 0;font-size:13px;color:var(--faint)}
.item__detail{margin:10px 0 0;max-width:68ch;font-size:14px;color:var(--muted)}
.item__evidence{margin:8px 0 0;font-size:14px}
.item__evidence span{color:var(--faint)}
.item__files{display:flex;flex-wrap:wrap;gap:4px 10px;margin:12px 0 0;font-size:13px;color:var(--faint);overflow-wrap:anywhere}
.item__files a{color:inherit}
.item__pending{margin:12px 0 0;font-size:14px;color:var(--warn)}
.pair{display:grid;gap:20px;margin-top:16px}
.sample{display:flex;flex-direction:column;margin:0;min-width:0}
.sample .shot{margin-top:0;max-height:none}
.sample figcaption{margin-top:6px;font-size:13px;color:var(--faint)}
.sample__none{flex:1;display:grid;place-items:center;min-height:96px;padding:12px;border-radius:12px;border:.5px dashed var(--faint);background:var(--chip);font-size:13px;color:var(--muted);text-align:center}
.sample__none--both{min-height:56px;margin:16px 0 0}
.item__invisible{margin:12px 0 0;font-size:14px;color:var(--muted)}
.answers{margin:14px 0 0;font-size:14px}
.answer{display:grid;grid-template-columns:10em minmax(0,1fr);gap:2px 16px;padding:8px 0 8px 12px;border-left:2px solid var(--line)}
.answer--chosen{border-left-color:var(--fg)}
.answer dt{font-weight:500}
.answer dd{margin:0;color:var(--muted)}
.answer__mark{display:inline-block;margin-left:4px;font-size:12px;font-weight:400;padding:0 8px;border-radius:999px;color:var(--bg);background:var(--fg)}
.answer__score{display:block;color:var(--fg)}
.projection{padding-top:24px;border-top:.5px solid var(--line)}
.ask{margin:32px 0 0;font-size:16px;font-weight:500;letter-spacing:-.01em}
@media (max-width:560px){.sample .shot{margin:0 -24px;border-radius:0;border-width:.5px 0}.answer{grid-template-columns:minmax(0,1fr)}}
@media (max-width:520px){.now{grid-template-columns:minmax(0,1fr)}.now>div+div{margin-top:20px;padding:20px 0 0;border-left:0;border-top:.5px solid var(--line)}}
@media print{.item{break-inside:avoid}}
`;

/**
 * The plan page for a checked plan: the scores now and after, then three
 * groups, each counted in its heading: the fixes ranked by points and
 * ticked, the optional changes unticked with why each is a choice, both with
 * their before-and-after screens, and the questions with what each answer
 * does. Then the ship score the plan reaches, and how to answer. `dir`
 * is the folder plan.json is in, which its shot paths are relative to.
 * Static: approval happens in the chat, so the page has nothing to press.
 *
 * With `inline`, the screens are embedded and the page links nowhere beside
 * itself; any shot embedded whole, uncropped, is added to `whole`.
 */
export function renderPlan(plan, dir, { inline = false, whole = [] } = {}) {
  const screens = { dir, inline, whole };
  const projection = projectShip(plan);
  const ranked = rankChanges(plan.changes);
  const where = [plan.target, plan.base].filter(Boolean);
  const approved = plan.approved ? day(plan.approved) : null;
  const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const optional = plan.changes.filter((c) => changeKind(c) === "optional");
  // Say what the after score assumes. An unanswered call with a cap counts as kept, whether or not after.ship already folds it in.
  const unanswered = plan.calls.filter((k) => hasCap(k) && k.answer == null).length;
  const afterWhy = unanswered
    ? `${unanswered === 1 ? "One question with a cap isn't" : `${unanswered} questions with caps aren't`} answered yet, so counted as kept.`
    : projection.held.length
      ? "With the questions you kept holding the ship score."
      : "With your questions below answered as shown.";

  const fixes = ranked.length
    ? `<p class="intro">What a reader needs, most points first, ticked: approving the plan approves them. The screens are shot on a scratch copy of the project, never the project itself.</p>${ranked.map((c, i) => changeItem(c, i + 1, screens)).join("\n")}`
    : `<p class="intro">No fixes proposed.</p>`;
  const taste = optional.length
    ? `<p class="intro">Where a law's answer depends on the design's theme or taste. Each is unticked: name the ones you want in the chat. None moves a score.</p>${optional.map((c) => changeItem(c, null, screens)).join("\n")}`
    : `<p class="intro">Nothing here depends on taste.</p>`;
  const calls = plan.calls.length
    ? `<p class="intro">What only you can decide, with what each answer does. One with a cap holds the ship score there until it's answered with one that lifts it.</p>${plan.calls.map((k) => callItem(k, { standalone: inline })).join("\n")}`
    : `<p class="intro">Nothing waits on you: every cap in this plan is one polish can lift.</p>`;
  const group = (kind, name, list, body, aside = "") =>
    `<section class="block group group--${kind}"><h2 class="group__head">${marker(kind)}<span>${name} <span class="group__count">· ${list.length}${aside}</span></span></h2>${body}</section>`;

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(`Plan: ${plan.title}`)}</title><style>${STYLE}</style></head>
<body><main class="wrap">
<h1>${esc(`Plan: ${plan.title}`)}</h1>
<p class="lede">${[...where.map((w) => `<code>${esc(w)}</code>`), count(ranked.length, "fix", "fixes"), optional.length && `${optional.length} optional`, count(plan.calls.length, "question", "questions"), approved ? `approved ${esc(approved)}` : "not yet approved"].filter(Boolean).join(" · ")}</p>
<div class="now">
<div><p class="label">Now</p><p class="big"><b>${fmt(plan.now.design)}</b><span>design · ${fmt(plan.now.ship)} ship</span></p></div>
<div><p class="label">After this plan</p><p class="big"><b>${fmt(plan.after.design)}</b><span>design · ${fmt(projection.ship)} ship</span></p><p class="why">${esc(afterWhy)}</p></div>
</div>
${group("fix", "Fixes", ranked, fixes)}
${group("optional", "Optional", optional, taste, " · your taste")}
${group("question", "Questions", plan.calls, calls)}
<section class="block projection"><p class="label">Ship score this plan reaches</p><p class="big"><b>${fmt(projection.ship)}</b><span>/10</span></p><p class="why">${esc(projectionWhy(plan, projection))}</p></section>
<p class="ask">${approved ? `Approved ${esc(approved)}: only the approved changes are made.` : esc(ASK)}</p>
<footer>Made by Keyline from ${inline ? "plan.json, with its sample screens embedded" : "plan.json beside this file"}. Your answers go into it, and only the approved changes are made.</footer>
</main></body></html>
`;
}

const megabytes = (n) => `${(n / 1024 / 1024).toFixed(1)} MB`;

/**
 * Check `dir/plan/plan.json` and render it as `dir/plan/plan.html`, as
 * `keyline plan` does; with `inline`, its screens embedded. Says through
 * `warn` when an inline page passes `limit` bytes. Returns the path; throws a
 * PlanError.
 */
export function renderPlanDir(dir, { inline = false, warn = () => {}, limit = INLINE_LIMIT } = {}) {
  const plan = readPlan(dir);
  const planDir = join(dir, "plan");
  const file = join(planDir, "plan.html");
  const whole = [];
  const html = renderPlan(plan, planDir, { inline, whole });
  writeFileSync(file, html);
  const bytes = Buffer.byteLength(html);
  if (inline && bytes > limit) {
    const why = whole.length
      ? `${whole.length === 1 ? "1 screen went" : `${whole.length} screens went`} in whole, not cropped: ${[...new Set(whole)].map((f) => relative(planDir, f)).join(", ")}`
      : "the cropped screens are large; tighter boxes make smaller crops";
    warn(`plan.html is ${megabytes(bytes)} with its screens embedded, over the ${megabytes(limit)} a page to publish or attach should stay under: ${why}.`);
  }
  return file;
}
