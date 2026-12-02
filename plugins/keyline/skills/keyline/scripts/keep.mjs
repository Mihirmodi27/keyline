#!/usr/bin/env node
/**
 * Record that a finding is deliberate, so no check, guard, audit or polish
 * raises it again. The record is .keyline/decisions.json (check/decisions.mjs)
 * plus one line under DESIGN.md's ## Decisions; commit both.
 *
 *   node keep.mjs src/cta.css:12 --reason "the brand red on the call to action"
 *   node keep.mjs f12 --reason "…"          a finding in keyline-report/findings.json
 *   node keep.mjs --list
 *   node keep.mjs --drop k3
 *
 * A decision is the user's: an agent runs this only when the user has said
 * the finding is deliberate, in their words, and passes those words as the
 * reason.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { isAbsolute, join, relative, resolve } from "node:path";
import { check } from "./check.mjs";
import { isMain } from "./check/cli.mjs";
import { outside, posixRel } from "./check/files.mjs";
import { parseArgs, splitList } from "./check/args.mjs";
import { DECISIONS_FILE, decide, decideElement, drop, keyOf, noteInDesign, placed, projectWide, readDecisions, unnoteInDesign } from "./check/decisions.mjs";

const USAGE = `keyline keep — record that a finding is deliberate, so Keyline stops raising it.

  npx trykeyline keep <finding> --reason "<why>"
  npx trykeyline keep --list
  npx trykeyline keep --drop <id[,id…]>

<finding> is either
  file:line           a detector finding on that line (add --rule <id> when the line has several)
  f12                 a finding in a report's findings.json (keyline-report, or --report <dir>).
                      One seen on a page is kept at every width and theme it was seen in.

Options:
  --reason, -m <why>  required: why it's deliberate, in the words of whoever decided
  --rule <id>         which finding on the line; with --element, the rule to keep
  --element <sel>     keep --rule on every element matching it (.pill, span.badge), on
                      every page, width and theme: a choice the design made once
  --report <dir>      the report the id comes from (default keyline-report, then smoke-report)
  --by <name>         who decided (default: git's user.name)
  --root <dir>        the project (default .)
  --list              every decision recorded, and who made it
  --drop <id>         take a decision back: the finding is raised again

Decisions go in ${DECISIONS_FILE} and DESIGN.md's ## Decisions. Commit both.
A contrast failure on text can't be kept.`;

const KEEP_OPTIONS = { values: ["reason", "rule", "report", "by", "root", "drop", "element"], switches: ["list"], aliases: { m: "reason" } };

function parse(argv) {
  const a = parseArgs(argv, KEEP_OPTIONS);
  if (a.error) return { error: `${a.error} (try --help)` };
  if (a._.length > 1) return { error: `one finding at a time: ${a._[0]}, then ${a._[1]}` };
  return {
    root: a.root ?? ".",
    what: a._[0] ?? null,
    reason: a.reason ?? null,
    rule: a.rule ?? null,
    element: a.element ?? null,
    report: a.report ?? null,
    by: a.by ?? null,
    list: Boolean(a.list),
    drop: a.drop === undefined ? null : splitList(a.drop),
    help: Boolean(a.help),
  };
}

const whoAmI = (root) => {
  const r = spawnSync("git", ["config", "user.name"], { cwd: root, encoding: "utf8" });
  return (r.status === 0 && r.stdout.trim()) || process.env.USER || process.env.USERNAME || "someone";
};

/** The detector's findings on one source line. */
function onLine(root, file, line, rule) {
  const abs = isAbsolute(file) ? file : resolve(root, file);
  const rel = posixRel(root, abs);
  if (outside(rel) || !existsSync(abs)) throw new Error(`no such file in the project: ${file}`);
  const result = check({ root, only: [rel] });
  const at = (list) => list.filter((f) => f.file === rel && f.line === line && (!rule || f.rule === rule));
  const open = at(result.findings);
  if (open.length) return { rel, open, lines: readFileSync(abs, "utf8").split("\n") };
  const kept = at(result.kept);
  if (kept.length) return { rel, open: [], kept };
  throw new Error(`the detector finds nothing${rule ? ` called ${rule}` : ""} on ${rel}:${line}${rule ? "" : ". Run keyline check on the file to see what it finds, and where"}`);
}

/** A report's findings.json, and where it is. */
function report(root, dirArg) {
  const dirs = dirArg ? [resolve(root, dirArg)] : ["keyline-report", "smoke-report"].map((d) => resolve(root, d));
  for (const dir of dirs) {
    const file = join(dir, "findings.json");
    if (existsSync(file)) return { dir, file, run: JSON.parse(readFileSync(file, "utf8")) };
  }
  throw new Error(`no findings.json in ${dirArg ?? "keyline-report or smoke-report"}: give the report with --report <dir>, or keep a source line as file:line`);
}

export function run(argv) {
  const o = parse(argv);
  if (o.error) {
    console.error(`keyline keep: ${o.error}`);
    return 2;
  }
  if (o.help || (!o.what && !o.list && !o.drop && !o.element)) {
    console.log(USAGE);
    return o.help ? 0 : 2;
  }
  const root = resolve(o.root);
  try {
    if (o.list) {
      const { list } = readDecisions(root);
      if (!list.length) console.log(`No decisions recorded in ${DECISIONS_FILE}.`);
      for (const d of list) console.log(`${d.id.padEnd(5)} ${d.rule}  ${d.where}\n      ${d.reason} (${d.by}, ${d.date})`);
      return 0;
    }

    if (o.drop) {
      const gone = drop(root, o.drop);
      const missing = o.drop.filter((id) => !gone.some((d) => d.id === id));
      if (gone.length) unnoteInDesign(root, gone.map((d) => d.id));
      for (const d of gone) console.log(`Dropped ${d.id}: ${d.rule} ${placed(d)} will be raised again.`);
      if (missing.length) console.error(`keyline keep: no decision called ${missing.join(", ")} (see --list)`);
      return missing.length ? 2 : 0;
    }

    const by = o.by || whoAmI(root);
    if (o.element) {
      if (o.what) throw new Error("--element keeps a rule wherever that element renders; give it with --rule, not a finding");
      const added = decideElement(root, { rule: o.rule, element: o.element, reason: o.reason, by });
      if (!added.length) {
        console.log(`Already kept: ${o.rule} on ${o.element}.`);
        return 0;
      }
      const design = noteInDesign(root, added);
      console.log(`Kept ${added[0].id}: ${o.rule} on every ${o.element}, on every page. Reason: ${added[0].reason} (${by}).`);
      console.log(`Recorded in ${DECISIONS_FILE}${design ? " and under DESIGN.md's ## Decisions" : ""}. Commit ${design ? "both" : "it"}.`);
      return 0;
    }
    let targets;
    let text = () => undefined;
    let fromReport = null;
    const source = o.what.match(/^(.+):(\d+)$/);
    if (/^f\d+$/.test(o.what)) {
      fromReport = report(root, o.report);
      const f = fromReport.run.findings.find((x) => x.id === o.what);
      if (!f) throw new Error(`no finding ${o.what} in ${relative(root, fromReport.file) || fromReport.file}`);
      // One element on one page: kept wherever the run saw it, at every width and theme.
      targets = f.page ? fromReport.run.findings.filter((x) => x.rule === f.rule && x.page === f.page && (x.selector ?? x.title) === (f.selector ?? f.title)) : [f];
    } else if (source) {
      const { rel, open, lines, kept } = onLine(root, source[1], Number(source[2]), o.rule);
      if (kept) {
        for (const f of kept) console.log(`Already kept: ${f.rule} ${placed(f.decision)} by ${f.decision.id}. Reason: ${f.decision.reason} (${f.decision.by}).`);
        return 0;
      }
      if (open.length > 1) throw new Error(`${rel}:${source[2]} has ${open.length} findings: ${[...new Set(open.map((f) => f.rule))].join(", ")}. Name one with --rule`);
      targets = open;
      text = (f) => lines[f.line - 1]?.trim() || undefined;
    } else {
      throw new Error(`not a finding: ${o.what}. Give file:line, or a report id like f12`);
    }

    const added = decide(root, targets, { reason: o.reason, by, text });
    if (!added.length) {
      console.log("Already kept: a decision covers it.");
      return 0;
    }
    const design = noteInDesign(root, added);

    if (fromReport) {
      // The report says so too, at once; the next render keeps it in step with the record.
      const byKey = new Map(added.map((d) => [d.key, d]));
      for (const f of fromReport.run.findings) {
        const d = byKey.get(keyOf(f));
        if (d) Object.assign(f, { status: "dismissed", decided: d.id, reason: d.reason, by: d.by });
      }
      writeFileSync(fromReport.file, JSON.stringify(fromReport.run, null, 2) + "\n");
    }

    for (const d of added) console.log(`Kept ${d.id}: ${d.rule} ${placed(d)}. Reason: ${d.reason} (${d.by}).`);
    if (targets.some(projectWide)) console.log(`This rule judges the whole project, not one line, so the decision holds for the whole project${targets.find(projectWide).area ? " area" : ""} until the finding goes away.`);
    console.log(`Recorded in ${DECISIONS_FILE}${design ? " and under DESIGN.md's ## Decisions" : ""}. Commit ${design ? "both" : "it"}.`);
    if (fromReport) console.log(`Redraw the report: npx trykeyline report ${relative(root, fromReport.dir) || "."}`);
    return 0;
  } catch (err) {
    console.error(`keyline keep: ${err.message}`);
    return 2;
  }
}

if (isMain(import.meta.url)) {
  process.exitCode = run(process.argv.slice(2));
}
