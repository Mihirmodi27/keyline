/**
 * Keyline's browser tools: the pages a product has, a walk through them, the
 * report, and the plan page. The audit and the smoke test are built on these.
 *
 *   keyline pages   [--root .] [--base URL] [--json]
 *   keyline capture (--base URL | --serve DIR) [--root .] [--out keyline-report]
 *   keyline report  [DIR] [--compare PREVIOUS-DIR]
 *   keyline plan    [DIR] [--inline]
 *
 * Exit codes: 0 done, 1 the walk found errors that are fixes (an optional
 * finding or a question never fails a run), 2 a usage error or a plan.json
 * that doesn't hold.
 */
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { parseOrExplain, splitList } from "trykeyline/check/args";
import { VIEWPORTS, unknownViewport } from "./browse/capture.mjs";
import { runWalk, target } from "./browse/command.mjs";
import { compareDirs } from "./browse/compare.mjs";
import { PlanError, renderPlanDir } from "./browse/plan.mjs";
import { renderDir, renderRun } from "./browse/report.mjs";
import { discover } from "./browse/routes.mjs";
import { walk } from "./browse/walk.mjs";

export { target };

const USAGE = `keyline browse — find a product's pages, walk them, report, and plan.

  keyline pages   [--root .] [--base URL] [--json]
      Every route: from the router's files, the sitemap and a crawl.

  keyline capture (--base URL | --serve DIR) [options]
      Visit every page at desktop and phone, light and dark; screenshot each,
      record load failures, error statuses, console errors, exceptions and
      failed requests; write findings.json and index.html.

  keyline report [DIR] [--compare PREVIOUS-DIR]
      Re-render DIR/index.html from DIR/findings.json (default keyline-report).
      With --compare, first mark each finding new, still or back since the
      run in PREVIOUS-DIR, list what was fixed, and diff the screenshots.

  keyline plan [DIR] [--inline]
      Check DIR/plan/plan.json (default keyline-report) and render the plan
      page beside it, plan.html: the scores now and after, the changes ranked
      by points with before and after sample screens, the calls only you can
      make, and the ship score the plan reaches. Exits 2 and names each field
      when plan.json doesn't hold.

Options for pages and capture:
  --base <url>          the running product, e.g. http://localhost:3000
  --serve <dir>         serve a static folder on a free port instead
  --root <dir>          the project's code, for routes (default: .)
  --limit <n>           at most this many pages (default 200 for pages, 40 for capture)

For pages:
  --json                the pages as JSON

For capture:
  --out <dir>           where the report goes (default: keyline-report)
  --routes <a,b>        only these paths
  --viewports <list>    desktop,phone (default both)
  --themes <list>       light,dark (default both)
  --headed              show the browser

For report and capture:
  --out <dir>           report: the report to re-render, instead of DIR
  --compare <dir>       an earlier report to compare with
  --threshold <pct>     a page whose screenshot changed more than this gets a
                        visual/changed note (default 0.01; one changed heading
                        on a 1440×900 page is about 0.08)
  --no-diff             compare findings only, not screenshots

For plan:
  --inline              embed each sample screen, cropped to its box, so
                        plan.html stands alone to publish or attach (it warns
                        past 5 MB)

  -h, --help            this`;

/** The options each command takes: anything else is a usage error, so a flag never goes unread in silence. */
const SPECS = {
  pages: { values: ["base", "serve", "root", "limit"], switches: ["json"] },
  capture: { values: ["base", "serve", "root", "out", "routes", "limit", "viewports", "themes", "compare", "threshold"], switches: ["headed", "no-diff"] },
  report: { values: ["out", "compare", "threshold"], switches: ["no-diff"] },
  plan: { values: [], switches: ["inline"] },
};

/** Every option any of pages, capture, report and plan takes. */
export const BROWSE_OPTIONS = {
  values: [...new Set(Object.values(SPECS).flatMap((s) => s.values))],
  switches: [...new Set(Object.values(SPECS).flatMap((s) => s.switches))],
};

/** Why `--compare` can't run, or null. A capture writes over its own folder, so the earlier run must live elsewhere. */
function compareProblem(dir, prev, { before = false } = {}) {
  const p = resolve(prev);
  if (p === dir) return `--compare needs an earlier report in another folder: ${before ? "a capture writes over its own, so copy it first (cp -R keyline-report keyline-report-before) or pass --out" : "this is the same one"}`;
  if (!existsSync(`${p}/findings.json`)) return `no findings.json in ${prev} to compare with`;
  return null;
}

const compareOptions = (opts) => ({ diff: !opts["no-diff"], threshold: Number(opts.threshold ?? 0.01) });

function sinceLine(run) {
  const c = run.compare;
  const v = c.visual;
  return `Since ${c.against}: ${c.new} new · ${c.returned} back · ${c.still} still · ${c.fixed} fixed${v ? ` · ${v.changed} of ${v.compared} screenshots changed` : ""}`;
}

/** `argv` is the command (pages, capture, report or plan) and its options. */
export async function run(argv) {
  const [cmd, ...rest] = argv;
  const opts = parseOrExplain(cmd, rest, SPECS[cmd]);
  if (!opts) return 2;
  if (opts.help) {
    console.log(USAGE);
    return 0;
  }
  if (cmd === "pages") return pages(opts);
  if (cmd === "report") return report(opts);
  if (cmd === "plan") return plan(opts);
  return capture(opts);
}

async function pages(opts) {
  const t = await target(opts);
  const found = await discover({ root: t?.root ?? resolve(opts.root ?? "."), base: t?.base ?? null, limit: Number(opts.limit ?? 200) });
  await t?.stop();
  if (opts.json) {
    console.log(JSON.stringify(found, null, 2));
    return 0;
  }
  for (const r of found.routes) console.log(`${r.path.padEnd(40)} ${r.sources.join(", ")}`);
  if (found.dynamic.length) {
    console.log(`\nNeed an example to visit:`);
    for (const d of found.dynamic) console.log(`${d.path.padEnd(40)} ${d.sample ? `→ ${d.sample}` : "no example found"}`);
  }
  return 0;
}

async function report(opts) {
  const dir = resolve(opts._[0] ?? opts.out ?? "keyline-report");
  if (!opts.compare) {
    console.log(renderDir(dir));
    return 0;
  }
  const err = compareProblem(dir, opts.compare);
  if (err) {
    console.error(err);
    return 2;
  }
  const run = await compareDirs(dir, resolve(opts.compare), compareOptions(opts));
  console.log(sinceLine(run));
  console.log(renderRun(dir, run));
  return 0;
}

function plan(opts) {
  if (opts._.length > 1) {
    console.error(`keyline plan: one report folder, got ${opts._.length}: ${opts._.join(" ")} (try --help)`);
    return 2;
  }
  try {
    console.log(renderPlanDir(resolve(opts._[0] ?? "keyline-report"), { inline: Boolean(opts.inline), warn: (m) => console.error(`keyline plan: ${m}`) }));
    return 0;
  } catch (err) {
    if (!(err instanceof PlanError)) throw err;
    console.error(`keyline plan: ${err.message}`);
    return 2;
  }
}

async function capture(opts) {
  const viewports = splitList(opts.viewports ?? "desktop,phone");
  const unknown = viewports.find((v) => !VIEWPORTS[v]);
  if (unknown) {
    console.error(`keyline capture: ${unknownViewport(unknown)}`);
    return 2;
  }
  return runWalk("capture", opts, {
    usage: USAGE,
    out: "keyline-report",
    check: (out) => opts.compare && compareProblem(out, opts.compare, { before: true }),
    walk: (t, out) =>
      walk({
        kind: "capture",
        base: t.base,
        root: t.root,
        out,
        routes: opts.routes ? splitList(opts.routes) : null,
        limit: Number(opts.limit ?? 40),
        viewports,
        themes: splitList(opts.themes ?? "light,dark"),
        headless: !opts.headed,
      }),
    compare: opts.compare && ((out) => compareDirs(out, resolve(opts.compare), compareOptions(opts))),
    tail: (run) => (run.compare ? [sinceLine(run)] : []),
    // Against an earlier run, only errors this run added fail it, as with the detector's baseline.
    failing: (run) => (run.compare ? run.findings.filter((f) => f.change === "new" || f.change === "returned") : run.findings),
  });
}
