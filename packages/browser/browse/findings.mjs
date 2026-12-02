/**
 * One format for everything Keyline reports about a running product: the
 * audit, the smoke test, a plain capture. Each run is a folder:
 *
 *   keyline-report/
 *     findings.json   the run, below
 *     index.html      the report, rendered from findings.json by report.mjs
 *     shots/          one PNG per page × viewport × theme
 *
 * findings.json:
 *
 *   {
 *     "version": 1,
 *     "kind": "audit" | "smoke" | "capture",
 *     "title": "Lumen", "base": "http://localhost:3000", "root": "/abs/project",
 *     "started": ISO, "finished": ISO,
 *     "scores": { "type": 3, … } | null,          // 0–4 per domain, audit only
 *     "scoresDraft": true,                        // audit only: both scores drafted by the runner, not yet settled by the agent
 *     "score": 7.5 | null,                        // the ship score out of 10, audit only, under every cap; 8 is ready to ship (score.mjs)
 *     "designScore": 8 | null,                    // the design score: the same draft, under only the caps polish can lift
 *     "history": [6, 7],                          // earlier runs' ship scores over the same pages, oldest first
 *     "designHistory": [6.5, null],               // their design scores, one a round as in history; null before there was one
 *     "summary": "one paragraph a person reads first" | null,
 *     "pages": [ Page ],
 *     "dynamic": [ { "path": "/projects/[id]", "sample": "/projects/42" | null, "file": … } ],
 *     "findings": [ Finding ]
 *   }
 *
 * The smoke test adds what it did: `checks` (the passes run), `stats`
 * ({ clicks, links, forms, tabbed, shiftChecked, hovered }), `skipped` ([{ what, why }],
 * actions left out for safety or by the config), `blocked` (requests the
 * guard stopped) and `testHost` (whether writes could run). An audit run with
 * --smoke keeps the same, with the smoke test's `summary`, as `smoke`, and
 * its findings beside the audit's, `owner` "call" unless they say otherwise,
 * and `kind` "smoke" unless the smoke test sorted them as a question or a
 * fix (smoke/clicks.mjs, its dead clicks).
 *
 * A Page:
 *
 *   route     "/settings"; `url`, `finalUrl` (after redirects), `title`, `status`
 *   shots     { "desktop-light": { "path": "shots/…png", "width": 1440, "height": 3120, "clipped": false } }
 *   file      the source file the router names for it, when there is one
 *   area      audit only: the area of DESIGN.md it falls in, and `preset`, the preset that judges it
 *   look      audit only: what the page uses (fonts, sizes, colours, corners …), for comparing it with
 *             `siblings`, the pages it was compared with (audit/siblings.mjs)
 *
 * A Finding (only `rule` and `title` are required):
 *
 *   id        stable within the run, e.g. "f12"
 *   kind      what it asks of the owner (kindOf, below):
 *               "fix"       a reader can't read, reach or trust something, or the
 *                           system contradicts itself. The default: it caps the
 *                           scores and counts in the domain scores
 *               "optional"  the law's answer depends on the design's theme or taste:
 *                           offered, never capping a score or counting in one
 *               "question"  content or a feature only the owner can decide, such as
 *                           a link to a page that doesn't exist yet: asked, never
 *                           capping a score or counting in one, whatever its `owner`
 *             A finding from before kinds names the run it came from here instead
 *             ("audit" | "smoke" | "capture" | "check"), as add() still fills it,
 *             and reads as a fix
 *   domain    type | color | layout | depth | motion | patterns | a11y | slop | flow | copy | states | runtime | visual
 *   rule      "a11y/name", "flow/dead-click", "slop/purple-hero" …
 *   law       "patterns.labels-name-the-action" — the law it comes from, by id, when there is one
 *   severity  "error" | "warning" | "info"
 *   title     one line a person understands without the rule id
 *   detail    what's wrong, what the reader feels, what to do
 *   evidence  the measurement: "2.36:1", "click changed nothing", "404"
 *   page      the route it was seen on
 *   viewport  "desktop" | "phone"
 *   theme     "light" | "dark"
 *   shot      the key of the page's shot it was seen in, e.g. "desktop-light"
 *   box       { x, y, w, h } in CSS pixels on that full-page shot — drawn in the report
 *   selector  a CSS selector for the element
 *   file      source file, relative to the project root, and `line`
 *   fingerprint, lineprint, scope
 *             the detector's (check): what matches it across runs and to a decision
 *   fix       the command that fixes it: "/keyline color", "/keyline polish --from keyline-report"
 *   owner     who can lift the cap it holds on the scores: "polish" | "call" | "app"; when
 *             absent, "call" for the flow and runtime domains, "polish" otherwise (score.mjs)
 *   steps     smoke only: the steps that reproduce it, in order
 *   status    "open" (default) | "accepted" | "dismissed" | "fixed" — set by a person, the auditing agent, or polish --from.
 *             "accepted" is a call answered "keep it" on the plan page: still open, and still
 *             capping the ship score, "kept by your choice"
 *   decided   the id of the recorded decision that keeps it (status "dismissed"), with its `reason` and `by`
 *
 * Compared with an earlier run (`report --compare`, see compare.mjs), each
 * finding also has `change` ("new" | "still" | "returned"), the run has
 * `compare` (the counts) and `fixed` (the earlier run's findings that are
 * gone), and each page has `diffs`, its screenshot diffs by shot key.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { SEVERITIES, bySeverity, dedupeKey, tally } from "trykeyline/check/findings";
import { matchDecisions, readDecisions } from "trykeyline/check/decisions";
import { shotKey } from "./capture.mjs";

/** What each domain is called in a report and a score's caps. */
export const DOMAIN_NAMES = {
  type: "Type",
  color: "Colour",
  layout: "Layout",
  depth: "Depth",
  motion: "Motion",
  patterns: "Patterns",
  a11y: "Accessibility",
  copy: "Copy",
  states: "States",
  slop: "AI slop",
  flow: "Flows",
  runtime: "Runtime",
  visual: "Visual change",
};

/** The command that fixes a finding in each law domain: a finding's `fix`. */
export const FIX = {
  type: "/keyline type",
  color: "/keyline color",
  layout: "/keyline layout",
  depth: "/keyline depth",
  motion: "/keyline motion",
  patterns: "/keyline patterns",
};

export function newRun({ kind, title = null, base = null, root = null }) {
  return {
    version: 1,
    kind,
    title,
    base,
    root,
    started: new Date().toISOString(),
    finished: null,
    scores: null,
    score: null,
    designScore: null,
    history: [],
    designHistory: [],
    summary: null,
    pages: [],
    findings: [],
  };
}

/**
 * Where on a page a finding was seen: the route, the pass (desktop and light
 * unless said), the shot its `box` is drawn on (`shot: false` when there's
 * none to draw on), the element, and `source`, the file and line it's written
 * at when that was found.
 */
export function at(route, { viewport = "desktop", theme = "light", shot = true, box, selector, source } = {}) {
  return { page: route, viewport, theme, shot: shot ? shotKey(viewport, theme) : undefined, box, selector, ...source };
}

/** Add a finding, filling defaults and an id. Returns it. */
export function add(run, f) {
  if (!f.rule || !f.title) throw new Error(`a finding needs a rule and a title: ${JSON.stringify(f)}`);
  const finding = {
    id: f.id ?? `f${run.findings.length + 1}`,
    kind: f.kind ?? run.kind,
    domain: f.domain ?? f.rule.split("/")[0],
    severity: SEVERITIES.includes(f.severity) ? f.severity : "warning",
    status: f.status ?? "open",
    ...f,
  };
  run.findings.push(finding);
  return finding;
}

/**
 * The same problem seen on many pages is one finding per page, but not twice
 * on one page. A source finding is one per line: two files with the same line
 * are two findings.
 */
export function dedupe(findings) {
  const seen = new Set();
  return findings.filter((f) => {
    const key = dedupeKey(f);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function sortFindings(findings) {
  return [...findings].sort((a, b) => bySeverity(a, b) || String(a.page).localeCompare(String(b.page)) || a.rule.localeCompare(b.rule));
}

/** Whether a finding still counts: not dismissed (by a person or a decision), not fixed. */
export const isOpen = (f) => f.status !== "dismissed" && f.status !== "fixed";

/** The three kinds a finding is, in the order a report lists them. */
export const KINDS = ["fix", "optional", "question"];

/** A finding's kind: "optional" or "question" when it says so, else "fix", which a finding without one is. */
export const kindOf = (f) => (f.kind === "optional" || f.kind === "question" ? f.kind : "fix");

/** Whether a finding is a fix: the only kind that caps a score, counts in one, or fails a run. */
export const isFix = (f) => kindOf(f) === "fix";

/** Open findings by severity and domain. */
export function counts(findings) {
  return tally(findings, { skip: (f) => !isOpen(f) });
}

/** Open findings by kind: `{ fix, optional, question }`. */
export function kindCounts(findings) {
  const c = Object.fromEntries(KINDS.map((k) => [k, 0]));
  for (const f of findings) if (isOpen(f)) c[kindOf(f)]++;
  return c;
}

/**
 * Mark the findings a recorded decision keeps (.keyline/decisions.json in the
 * project; see trykeyline's check/decisions.mjs): `status: "dismissed"`, and
 * `decided`, `reason` and `by` from the decision, so the report lists them
 * apart with why, and no score counts them. Marks from an earlier pass are
 * cleared first, so a decision dropped since reopens its finding. A broken
 * decisions file is reported and the run goes on without it. Mutates `run`.
 */
export function remember(run, root = run.root ?? process.cwd()) {
  let list = [];
  try {
    list = readDecisions(root).list;
  } catch (err) {
    console.error(`keyline: ${err.message} The report leaves the recorded decisions out.`);
  }
  for (const f of run.findings) {
    if (!f.decided) continue;
    f.status = "open";
    delete f.decided;
    delete f.reason;
    delete f.by;
  }
  const { pairs } = matchDecisions(run.findings.filter((f) => f.status !== "fixed"), list);
  for (const [f, d] of pairs) if (d) Object.assign(f, { status: "dismissed", decided: d.id, reason: d.reason, by: d.by });
  return run;
}

/**
 * Finish a run and write it: the recorded decisions applied (once, here),
 * then `settle(run)` (the audit drafts its scores, which decisions change),
 * then the findings de-duplicated, sorted and numbered. Returns the run.
 */
export function writeRun(dir, run, { settle } = {}) {
  run.finished ??= new Date().toISOString();
  remember(run);
  settle?.(run);
  run.findings = sortFindings(dedupe(run.findings)).map((f, i) => ({ ...f, id: `f${i + 1}` }));
  return saveRun(dir, run);
}

/** Write `dir/findings.json` as the run is: the one place it's written. Returns the run. */
export function saveRun(dir, run) {
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "findings.json"), JSON.stringify(run, null, 2) + "\n");
  return run;
}

export function readRun(dir) {
  const file = join(dir, "findings.json");
  if (!existsSync(file)) throw new Error(`no findings.json in ${dir}`);
  const run = JSON.parse(readFileSync(file, "utf8"));
  if (run.version !== 1) throw new Error(`findings.json version ${run.version} isn't one this Keyline reads`);
  return run;
}
