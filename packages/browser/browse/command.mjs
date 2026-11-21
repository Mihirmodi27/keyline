/**
 * What the commands that walk a product share (audit, smoke and capture): the
 * product to walk, the report folder, and the end of every run, from
 * findings.json to the exit code.
 */
import { existsSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { plural } from "trykeyline/check/findings";
import { counts, isFix, kindCounts, writeRun } from "./findings.mjs";
import { renderRun } from "./report.mjs";
import { serve } from "./serve.mjs";

/** The base URL to walk: the one given, or a static server over --serve. Null when there's neither. */
export async function target(opts) {
  if (opts.base) return { base: opts.base, root: resolve(opts.root ?? "."), stop: async () => {} };
  if (opts.serve) {
    const dir = resolve(opts.serve);
    if (!existsSync(dir)) throw new Error(`no folder ${opts.serve}`);
    const s = await serve(dir);
    return { base: s.url, root: resolve(opts.root ?? dir), stop: s.close };
  }
  return null;
}

/**
 * What a run found, in a line: `3 pages · 1 error · 2 warnings · 4 notes`, the
 * fixes, then the optional findings and questions when there are any
 * (`· 1 optional · 2 questions`). Open findings only.
 */
export function countsLine(run) {
  const c = counts(run.findings.filter(isFix));
  const k = kindCounts(run.findings);
  const others = [k.optional && `${k.optional} optional`, k.question && plural(k.question, "question")].filter(Boolean);
  return [plural(run.pages.length, "page"), plural(c.error, "error"), plural(c.warning, "warning"), plural(c.info, "note"), ...others].join(" · ");
}

/**
 * Run a command that walks the product, from its parsed options to its exit
 * code:
 *
 *   1. find the product (`target`), or say what the command `need`s
 *   2. `check(out)`, the folder the report goes in, for a reason not to start
 *   3. clear the last run's shots and diffs from it, so none outlive their pages
 *   4. `walk(t, out)`: the run
 *   5. write it (findings.mjs's writeRun: the decisions applied, then
 *      `settle(run, out)`), and `compare(out)` it with an earlier one if asked
 *   6. render index.html, print `head(run)`, the counts and `tail(run)`
 *
 * Returns 2 for a usage error, 1 when the run has open errors that are fixes
 * (`failing` picks the ones that count; an optional finding or a question
 * never fails a run), 0 otherwise. A static server started for
 * --serve is stopped however the run ends.
 */
export async function runWalk(name, opts, { usage, need = "--base <url> or --serve <dir>", out: defaultOut, check, walk, settle, compare, head = () => [], tail = () => [], failing = (run) => run.findings }) {
  const t = await target(opts);
  if (!t) {
    console.error(`${name} needs ${need}\n`);
    console.error(usage);
    return 2;
  }
  try {
    const out = resolve(opts.out ?? defaultOut);
    const problem = check?.(out);
    if (problem) {
      console.error(problem);
      return 2;
    }
    for (const dir of ["shots", "diffs"]) rmSync(join(out, dir), { recursive: true, force: true });
    let run = writeRun(out, await walk(t, out), { settle: settle && ((r) => settle(r, out)) });
    if (compare) run = await compare(out);
    const file = renderRun(out, run);
    console.log(["", ...head(run), countsLine(run), ...tail(run), file].join("\n"));
    return counts(failing(run).filter(isFix)).error ? 1 : 0;
  } finally {
    await t.stop();
  }
}
