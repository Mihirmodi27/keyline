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
 *     "scoresDraft": true,                        // audit only: drafted by the runner, not yet settled by the agent
 *     "score": 7.5 | null,                        // out of 10, audit only; 8 is ready to ship (score.mjs)
 *     "history": [6, 7],                          // earlier runs' scores over the same pages, oldest first
 *     "summary": "one paragraph a person reads first" | null,
 *     "pages": [ Page ],
 *     "dynamic": [ { "path": "/projects/[id]", "sample": "/projects/42" | null, "file": … } ],
 *     "findings": [ Finding ]
 *   }
 *
 * The smoke test adds what it did: `checks` (the passes run), `stats`
 * ({ clicks, links, forms, tabbed, shiftChecked }), `skipped` ([{ what, why }],
 * actions left out for safety or by the config), `blocked` (requests the
 * guard stopped) and `testHost` (whether writes could run).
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
 *   kind      "audit" | "smoke" | "capture" | "check"
 *   domain    type | color | layout | depth | motion | patterns | a11y | slop | flow | copy | states | runtime | visual
 *   rule      "a11y/name", "flow/dead-click", "slop/purple-hero" …
 *   law       "patterns law 1" — the law it comes from, when there is one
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
 *   steps     smoke only: the steps that reproduce it, in order
 *   status    "open" (default) | "accepted" | "dismissed" | "fixed" — set by a person, the auditing agent, or polish --from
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
    history: [],
    summary: null,
    pages: [],
    findings: [],
  };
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

/** Open findings by severity and domain: dismissed and fixed ones don't count. */
export function counts(findings) {
  return tally(findings, { skip: (f) => f.status === "dismissed" || f.status === "fixed" });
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

export function writeRun(dir, run) {
  mkdirSync(dir, { recursive: true });
  run.finished ??= new Date().toISOString();
  remember(run);
  run.findings = sortFindings(dedupe(run.findings)).map((f, i) => ({ ...f, id: `f${i + 1}` }));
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
