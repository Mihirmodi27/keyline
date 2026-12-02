/**
 * The audit's machine half: walk every page of a running product at desktop
 * and phone, light and dark; measure contrast, names, targets, overflow, the
 * type actually rendered, copy and the tells of AI slop inside each page; add
 * the detector's findings from the source; draft a score per domain and the
 * two out of 10, design and ship; write keyline-report/ (findings.json,
 * index.html, shots/).
 *
 * The agent's half follows (commands/audit.md): look at the shots, add the
 * findings only judgement can make, settle the scores, write the summary, and
 * re-render with `keyline report`.
 *
 *   keyline audit --base http://localhost:3000 [--root .]
 *   keyline audit --serve dist
 *   keyline audit --base … --quick [--routes /pricing]     one page, the quick read
 *   keyline audit --base … --smoke                         the smoke test too, in the same report
 *
 * Exit codes: 0 done, 1 errors found that are fixes, 2 a usage error.
 */
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { FIX, add, at, isFix, isOpen, readRun } from "./browse/findings.mjs";
import { designScore, draftScore, ownerOf, scoreTrails } from "./browse/score.mjs";
import { walk } from "./browse/walk.mjs";
import { runWalk } from "./browse/command.mjs";
import { parseOrExplain, splitList } from "trykeyline/check/args";
import { auditProbe } from "./audit/probe.mjs";
import { strayPages } from "./audit/siblings.mjs";
import { smoke } from "./smoke.mjs";
import { loadConfig } from "./smoke/config.mjs";
import { check } from "trykeyline/check";
import { DOMAINS } from "trykeyline/check/rules";
import { readDesign } from "trykeyline/check/design";

const USAGE = `keyline audit — every page, measured, in one report.

  keyline audit (--base URL | --serve DIR) [options]

Options:
  --base <url>        the running product
  --serve <dir>       serve a static folder instead
  --root <dir>        the project's code: routes, and the detector (default: .)
  --out <dir>         where the report goes (default: keyline-report)
  --routes <a,b>      only these paths
  --limit <n>         at most this many pages (default 40)
  --title <name>      the product's name, in the report's heading
  --quick             one page (the first route, or /), desktop and phone, light only
  --smoke             also run the smoke test over the same pages, into the same
                      report, so the scores start from its caps too: broken
                      links, stuck states, a dead control that repeats one that
                      works. A placeholder link, or a dead control that's the
                      only place its feature lives, is a question: no cap. Its settings come from
                      keyline.smoke.json; writes run only on a test host, as in
                      keyline smoke (see keyline smoke --help)
  --no-check          skip the source detector
  --motion            leave motion on (default: reduced, so pages are shot settled)
  --headed            show the browser
  -h, --help          this`;

/** The six law domains the scores are kept for, and where the audit's own rules fall among them. */
export const SCORED = DOMAINS;
export { FIX };
const SCORE_DOMAIN = {
  a11y: "patterns",
  copy: "patterns",
  states: "patterns",
  runtime: "patterns",
  "a11y/target-size": "layout",
  "a11y/headings": "type",
  "color/contrast": "color",
  "slop/gradient-text": "color",
  "slop/purple-gradient": "color",
  "slop/glass-everywhere": "depth",
  "slop/card-grid": "depth",
  "slop/eyebrows": "type",
  "slop/emoji-bullets": "patterns",
  "slop/generic-copy": "patterns",
  "slop/placeholder-brands": "patterns",
};

/**
 * Notes that name what the project already has — the token a raw value equals,
 * the component a new one copies, the values a page's siblings share — or say a
 * page differs from them. They guide the next change; they don't mark the
 * product down, so the draft leaves them out (warnings and errors still count).
 */
const UNSCORED = new Set(["type/raw-size", "layout/raw-space", "layout/raw-radius", "depth/raw-shadow", "depth/component-copy", "depth/hand-rolled"]);
/**
 * Checks new in 0.5.2, from corrections an owner had to make by hand. They report as notes and
 * cost nothing until their precision is measured on real products; then each moves to the
 * severity its layer earns (a law a fix, a dial only against a value DESIGN.md records).
 */
export const TRIAL = new Set([
  "layout/row-mismatch",
  "type/mark-over-label",
  "type/rank-inverted",
  "color/error-not-danger",
  "layout/pill-padding",
  "patterns/empty-no-glyph",
  "layout/hover-shift",
  "color/current-follows-pointer",
]);
for (const rule of TRIAL) UNSCORED.add(rule);
export const unscored = (f) => f.severity === "info" && (UNSCORED.has(f.rule) || /\/stray-page$/.test(f.rule));

export function scoreDomain(f) {
  const domain = f.domain ?? f.rule.split("/")[0];
  return SCORE_DOMAIN[f.rule] ?? (SCORED.includes(domain) ? domain : SCORE_DOMAIN[domain] ?? "patterns");
}

/**
 * A draft score per domain from the findings: 4 with nothing to report, down
 * by each distinct rule broken (an error 1.5, a warning 0.75, a note 0.15),
 * plus up to 1 more for how many places break it. Consistency notes (`unscored`) cost nothing. The agent settles the
 * real score; the draft keeps a mechanical floor under the judgement.
 *
 * Only the fixes polish can lift count (score.mjs's owners): a dead click
 * or a console error is the owner's call, and holds the ship score by its cap,
 * not the design score through a domain; an optional finding or a question
 * (findings.mjs's kindOf) counts in no score at all.
 */
export function draftScores(findings) {
  const scores = {};
  for (const d of SCORED) {
    const rules = new Map();
    for (const f of findings) {
      if (!isOpen(f) || !isFix(f) || unscored(f) || ownerOf(f) !== "polish" || scoreDomain(f) !== d) continue;
      const w = f.severity === "error" ? 1.5 : f.severity === "warning" ? 0.75 : 0.15;
      const r = rules.get(f.rule) ?? { w: 0, n: 0 };
      rules.set(f.rule, { w: Math.max(r.w, w), n: r.n + 1 });
    }
    // Each rule broken costs its weight once, plus a little for how widely it's broken.
    const penalty = [...rules.values()].reduce((sum, r) => sum + r.w + Math.min(1, (r.n - 1) * 0.1), 0);
    scores[d] = Math.max(0, Math.min(4, Math.round(4 - penalty)));
  }
  return scores;
}

/** The score trails (score.mjs) from the run already in `out`, the folder this audit writes over. */
export function carryTrails(out, routes) {
  let prev = null;
  try {
    prev = readRun(out);
  } catch {
    // No earlier run there, or one this Keyline can't read: the trails start here.
  }
  return scoreTrails(prev, routes);
}

/**
 * The readable floor each preset sets, in px: the type guide's dials
 * (domains/type/guide.md, ## Dials, the "Readable floor" row). Text set under
 * it is `type/tiny-text`. A preset with no column there, or a page with no
 * preset, takes the default.
 */
// Glass isn't a column there: its own scale sets 11px (glass/type/scale.md).
export const TYPE_FLOORS = { editorial: 12, product: 11, expressive: 12, glass: 11 };
const DEFAULT_FLOOR = 12;
export const typeFloor = (preset) => TYPE_FLOORS[preset] ?? DEFAULT_FLOOR;

/** DESIGN.md at `root`, or null when there's no project there or no DESIGN.md in it. */
function designAt(root) {
  if (!root || !existsSync(root)) return null;
  const design = readDesign(root);
  return design.found ? design : null;
}

/**
 * Which preset judges each page: its area's, when DESIGN.md's | Areas | puts
 * it in one (by the page's source file, else its route), the project's
 * otherwise. Written on each page as `preset`, and `area` when it has one, so
 * the report shows it and the agent judges the page by those dials.
 */
export function placePages(run, root) {
  const design = designAt(root);
  if (!design) return run;
  for (const p of run.pages) {
    const area = design.areaForPage(p.route, p.file);
    if (area) p.area = area.pattern;
    const preset = area?.preset ?? design.preset;
    if (preset) p.preset = preset;
  }
  return run;
}

/** The detector's findings, as report findings pointing at source lines. Its walk already skips reports, dependencies and build output. */
export function sourceFindings(run, root) {
  // Every finding, kept ones too: remember() marks those, so the report shows them apart with their reasons.
  const result = check({ root, paths: ["."], decisions: false });
  for (const f of result.findings) {
    const [title, ...rest] = f.message.split(/(?<=\.)\s+/);
    add(run, {
      kind: "check",
      rule: f.rule,
      domain: f.domain,
      law: f.law,
      severity: f.severity,
      title: title.replace(/\.$/, ""),
      detail: rest.join(" ") || undefined,
      file: f.file,
      line: f.line,
      fingerprint: f.fingerprint,
      lineprint: f.lineprint,
      scope: f.scope,
      fix: FIX[f.domain],
    });
  }
}

export const AUDIT_OPTIONS = {
  values: ["base", "serve", "root", "out", "routes", "limit", "title"],
  switches: ["quick", "no-check", "motion", "headed", "smoke"],
};

/**
 * The smoke test over the pages the audit visited, its findings added to the
 * audit's run with their steps, owned by the owner's call unless they say
 * otherwise. Its shots go to a scratch folder, removed after: its findings are
 * drawn on the audit's shots of the same page, viewport and theme. What it
 * did (checks, stats, skipped, blocked, testHost, summary) is kept as
 * `run.smoke`. `smokeRun` is smoke.mjs's entry point, a parameter for tests.
 */
export async function addSmoke(run, { base, root, config, headless = true, smokeRun = smoke }) {
  const routes = run.pages.map((p) => p.route);
  if (!routes.length) return run;
  const scratch = mkdtempSync(join(tmpdir(), "keyline-audit-smoke-"));
  try {
    const found = await smokeRun({ base, root, out: scratch, config, opts: { routes: routes.join(","), limit: String(routes.length) }, headless });
    // A page wider than a phone is one bug, which the audit has already measured as its own overflow,
    // a finding polish can lift: the smoke test's is left out wherever the audit has one for the same pass.
    const pass = (f) => `${f.page}|${f.viewport}|${f.theme}`;
    const overflows = new Set(run.findings.filter((f) => f.rule === "layout/horizontal-overflow").map(pass));
    for (const { id, ...f } of found.findings) {
      if (f.rule === "flow/phone-overflow" && overflows.has(pass(f))) continue;
      add(run, { ...f, owner: f.owner ?? "call" });
    }
    run.smoke = { checks: found.checks, stats: found.stats, skipped: found.skipped, blocked: found.blocked, testHost: found.testHost, summary: found.summary };
    return run;
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

export async function run(argv) {
  const opts = parseOrExplain("audit", argv, AUDIT_OPTIONS);
  if (!opts) return 2;
  if (opts._.length) {
    console.error(`keyline audit: no command '${opts._[0]}' (try --help)`);
    return 2;
  }
  if (opts.help) {
    console.log(USAGE);
    return 0;
  }
  const quick = Boolean(opts.quick);
  const routes = opts.routes ? splitList(opts.routes) : quick ? ["/"] : null;
  // The smoke test's settings, read before anything runs, so a broken file is a usage error as in keyline smoke.
  let smokeConfig = null;
  if (opts.smoke) {
    try {
      smokeConfig = loadConfig({ root: resolve(opts.root ?? opts.serve ?? "."), file: null });
    } catch (err) {
      console.error(`keyline audit --smoke: ${err.message}`);
      return 2;
    }
  }

  return runWalk("audit", opts, {
    usage: USAGE,
    out: "keyline-report",
    walk: async (t, out) => {
      // Each page's type is held to the floor of the preset that judges it, as placePages will place it.
      const design = designAt(t.root);
      // A floor DESIGN.md records beats its preset's, on the pages its own preset judges.
      const floor = (route, file) => {
        const preset = design?.presetForPage(route, file);
        return design?.floor && preset === design.preset ? design.floor : typeFloor(preset);
      };
      // What DESIGN.md's Scope leaves out isn't walked, so it isn't measured or scored.
      const phone = design?.scope?.phone !== false;
      const signatures = new Map();
      const looks = new Map();
      const result = await walk({
        kind: "audit",
        title: opts.title ?? null,
        base: t.base,
        root: t.root,
        out,
        routes: quick ? routes.slice(0, 1) : routes,
        limit: quick ? 1 : Number(opts.limit ?? 40),
        viewports: phone ? ["desktop", "phone"] : ["desktop"],
        themes: quick ? ["light"] : ["light", "dark"],
        headless: !opts.headed,
        // Shot and measured as a reader sees the page once it settles: opening sequences and
        // scroll reveals done. --motion audits with motion on, as a first visit plays it.
        reducedMotion: !opts.motion,
        // Structure, type, copy and slop are measured once per page, on the first (desktop, light) pass.
        probeFor: (viewport, theme, route, file) => [{ name: "audit", fn: auditProbe, arg: { viewport, theme, firstPass: viewport === "desktop" && theme === "light", floor: floor(route, file) } }],
        judge: (run, v) => {
          const raw = v.results.audit;
          // A page without a dark theme renders the same colours in the dark pass; skip its repeats.
          const meta = Array.isArray(raw) ? raw.find((f) => f.meta) : null;
          if (meta?.look) looks.set(v.route, meta.look);
          if (meta) {
            const key = `${v.route}|${v.viewport}`;
            if (v.theme === "light") signatures.set(key, meta.signature);
            else if (signatures.get(key) === meta.signature) return;
          }
          const pass = { viewport: v.viewport, theme: v.theme };
          if (!Array.isArray(raw)) {
            if (raw?.error) add(run, { ...at(v.route, { ...pass, shot: false }), rule: "runtime/probe-failed", severity: "info", title: "The audit's checks couldn't run on this page", evidence: raw.error });
            return;
          }
          for (const f of raw.filter((f) => !f.meta)) {
            add(run, { ...f, kind: "audit", ...at(v.route, { ...pass, shot: Boolean(v.shot && f.box), box: f.box, selector: f.selector }), fix: f.fix ?? FIX[scoreDomain(f)] });
          }
        },
      });
      if (!phone) result.outOfScope = [{ what: "phone width", why: `DESIGN.md's Scope: ${design.scope.text}` }];
      if (!opts["no-check"] && existsSync(t.root)) sourceFindings(result, t.root);
      placePages(result, t.root);
      // Each page beside its siblings: measured on the first pass, compared once every page is placed in its area.
      for (const p of result.pages) if (looks.has(p.route)) p.look = looks.get(p.route);
      strayPages(result, add);
      if (smokeConfig) await addSmoke(result, { base: t.base, root: t.root, config: smokeConfig, headless: !opts.headed });
      return result;
    },
    // Scored once the decisions are applied: what the user has decided is deliberate doesn't count against a score.
    settle: (result, out) => {
      const pages = result.pages.length;
      result.scores = draftScores(result.findings);
      result.score = draftScore(result.scores, result.findings, { pages });
      result.designScore = designScore(result.scores, result.findings, { pages });
      Object.assign(result, carryTrails(out, result.pages.map((p) => p.route)));
      result.scoresDraft = true;
    },
  });
}
