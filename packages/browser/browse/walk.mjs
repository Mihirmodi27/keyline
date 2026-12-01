/**
 * Walk a running product: every route × viewport × theme, one fresh browser
 * context per pass. The first pass also follows the links each page renders,
 * so a client-side app's pages are found even when its server HTML shows none.
 *
 * `walk()` returns a run (see findings.mjs) with the pages, their shots and the
 * runtime findings every walk can make: pages that fail to load, error
 * statuses, console errors, uncaught exceptions and failed requests. Callers
 * pass `probes` to measure more inside each page and `judge` to turn what they
 * measured into findings: the audit and the smoke test are both a walk plus
 * their own probes and judges. `probeFor(viewport, theme, route, file)` adds
 * probes that depend on the pass or the page, `file` being the page's source
 * file when the router names one.
 */
import { add, at, newRun } from "./findings.mjs";
import { THEMES, openPass, shotKey, visit } from "./capture.mjs";
import { discover, routesFromCode } from "./routes.mjs";
import { launch } from "./playwright.mjs";
import { toStderr } from "./util.mjs";

/**
 * The pages a walk starts from: the routes given or found, an example of each
 * route with a parameter (`examples` names one by pattern, else the crawl's
 * sample), and any example whose pattern wasn't among them. Only the pages
 * `allow` lets through, at most `limit`, and the home page when none are
 * left. `found` is discover()'s `{ routes, dynamic }`. Returns the `queue` and
 * the run's `dynamic`, each with the sample it was given.
 */
export function pagesToVisit(found, { examples = {}, allow = () => true, limit }) {
  const paths = found.routes.map((r) => r.path);
  const dynamic = found.dynamic.map((d) => ({ path: d.path, sample: examples[d.path] ?? d.sample ?? null, file: d.file ?? null }));
  for (const d of dynamic) if (d.sample) paths.push(d.sample);
  for (const [pattern, example] of Object.entries(examples)) {
    if (!paths.includes(example) && !dynamic.some((d) => d.path === pattern)) paths.push(example);
  }
  const queue = [...new Set(paths)].filter(allow).slice(0, limit);
  return { queue: queue.length ? queue : ["/"], dynamic };
}

export async function walk({
  kind = "capture",
  title = null,
  base,
  root = null,
  out,
  routes = null, // the pages to visit instead of discovering them
  examples = {}, // a page to visit for each route with a parameter: { "/projects/[id]": "/projects/42" }
  allow = () => true, // (path) => whether a page may be opened, given, found or linked to
  limit = 40,
  viewports = ["desktop", "phone"],
  themes = THEMES,
  probes = [],
  probeFor = null,
  judge = null,
  headless = true,
  reducedMotion = false,
  // Optional, for callers that drive more than a walk (the smoke test):
  browser: shared = null, // a browser already launched; left open
  storageState = undefined, // a signed-in session for every context
  prepare = null, // async (context, { viewport, theme }) before any page opens: route guards, init scripts
  log = toStderr,
}) {
  const run = newRun({ kind, title, base, root });
  const found = routes ? { routes: routes.map((path) => ({ path, sources: ["given"] })), dynamic: [] } : await discover({ root, base, limit });
  const { queue, dynamic } = pagesToVisit(found, { examples, allow, limit });
  const known = new Set(queue);
  run.dynamic = dynamic;
  // Each page's source file, where the router names one: it places the page in an area of DESIGN.md.
  const sourceOf = new Map();
  for (const r of routes ? (root ? routesFromCode(root) : []) : found.routes) if (r.file && !r.dynamic) sourceOf.set(r.path, r.file);
  for (const d of dynamic) if (d.sample && d.file && !sourceOf.has(d.sample)) sourceOf.set(d.sample, d.file);

  const browser = shared ?? (await launch({ root: root ?? process.cwd(), headless, log }));
  const pages = new Map();
  try {
    let first = true;
    for (const viewport of viewports) {
      for (const theme of themes) {
        const context = await openPass(browser, { viewport, theme, reducedMotion, storageState, prepare });
        for (let i = 0; i < queue.length; i++) {
          const route = queue[i];
          log(`  ${viewport} ${theme}  ${route}`);
          const v = await visit(context, { base, route, out, viewport, theme, probes: probeFor ? [...probes, ...probeFor(viewport, theme, route, sourceOf.get(route))] : probes });
          if (first) {
            for (const link of v.links) {
              if (!known.has(link) && known.size < limit && allow(link)) {
                known.add(link);
                queue.push(link);
              }
            }
          }
          const page = pages.get(route) ?? { route, ...(sourceOf.has(route) ? { file: sourceOf.get(route) } : {}), url: v.url, title: v.title, status: v.status, finalUrl: v.finalUrl, shots: {} };
          if (v.shot) page.shots[shotKey(viewport, theme)] = v.shot;
          pages.set(route, page);
          runtimeFindings(run, v, first);
          if (judge) await judge(run, v);
        }
        await context.close();
        first = false;
      }
    }
  } finally {
    if (!shared) await browser.close();
  }
  run.pages = [...pages.values()];
  return run;
}

/** What any walk can say about a page from its load alone. Console and network only on the first pass, so one bug isn't reported four times. */
export function runtimeFindings(run, v, firstPass) {
  const where = at(v.route, { viewport: v.viewport, theme: v.theme, shot: Boolean(v.shot) });
  if (v.navError) {
    add(run, { ...where, rule: "runtime/load-failed", severity: "error", title: "The page didn't load", evidence: v.navError, detail: "Opening this URL failed or timed out, so nothing on it could be checked." });
    return;
  }
  if (v.status >= 400) {
    add(run, { ...where, rule: "runtime/http-status", severity: "error", title: `The page answers ${v.status}`, evidence: `HTTP ${v.status}`, detail: "A route the product links to or declares returns an error status." });
  }
  if (!firstPass) return;
  for (const e of v.log.pageErrors) {
    add(run, { ...where, rule: "runtime/exception", severity: "error", title: "An uncaught exception on load", evidence: e.text, detail: "Script threw while the page loaded. Whatever ran after it may be missing." });
  }
  // The browser logs every failed request as a console error too; those are reported once, as requests.
  for (const e of v.log.console.filter((c) => c.type === "error" && !/^Failed to load resource/.test(c.text))) {
    add(run, { ...where, rule: "runtime/console-error", severity: "warning", title: "A console error on load", evidence: e.text });
  }
  for (const r of v.log.failedRequests) {
    add(run, {
      ...where,
      rule: "runtime/request-failed",
      severity: r.sameOrigin ? "error" : "warning",
      title: r.sameOrigin ? "A request to the product failed" : "A third-party request failed",
      evidence: `${r.method} ${r.url.slice(0, 160)} → ${r.status ?? r.error}`,
    });
  }
}
