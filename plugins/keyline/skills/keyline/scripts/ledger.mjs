#!/usr/bin/env node
/**
 * The pass ledger: one verdict for every rule a domain pass is held to, with no dependencies.
 *
 *   node ledger.mjs new <domain> --kind fix|audit [--root <project>] [--preset <preset>]
 *                   [--round <n>] [--target <route or file>] [--report <dir>] [--out <file>]
 *                   [--from <report dir>] [--only <id,id>] [--screens <file,file>] [--no-detector]
 *                                   write a blank ledger listing every rule, read from the guides now,
 *                                   to <report dir>/passes/ (default <project>/keyline-report)
 *   node ledger.mjs check <file …> [--json]
 *                                   is every rule answered, and does every answer point at something?
 *   node ledger.mjs merge <report dir> [ledger …]
 *                                   add complete audit ledgers' findings to <report dir>/findings.json
 *
 * A pass that works from memory of a guide skips the rules it doesn't remember. The ledger
 * makes skipping visible: it lists the domain's laws, dial rows and checklist lines (and, under
 * preset glass, Glass's recipes and checklist), with the detector's findings and the critique's
 * measurements (`--from`) attached as leads, and `check` fails until each one has a verdict:
 *
 *   holds    seen: what was looked at — a file:line, a route, a measurement
 *   broken   seen + evidence; in a fix pass, why it was left (it goes to ## Open issues)
 *   fixed    seen + evidence (fix passes only)
 *   n/a      why it doesn't apply to this target
 *
 * Each `touched` entry names the element and the `props` the pass changed, so the recheck
 * goes only to the domains that own those properties (`system/workers.md`).
 *
 * The script checks the form, not the judgement. It can't tell a true "holds" from a
 * rubber stamp; it can only refuse an empty one and flag one pointer reused across many.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { readDesign, section } from "./check/design.mjs";
import { parseOrExplain, splitList } from "./check/args.mjs";
import { isMain } from "./check/cli.mjs";
import { check } from "./check.mjs";
import { dedupeKey } from "./check/findings.mjs";
import { DOMAINS } from "./check/rules.mjs";
import { resolveOld } from "./law-ids.mjs";

export { DOMAINS };

const SKILL = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const VERDICTS = ["holds", "broken", "fixed", "n/a"];
/** A pointer shared by more "holds" than this reads as a rubber stamp. */
const SAME_POINTER = 5;

const clip = (s) => (s.length > 120 ? `${s.slice(0, 117)}…` : s);
const plain = (s) => s.replace(/\*\*|`/g, "").trim();

/** Body rows of every table in a section's lines: skip each header (the row before `|---`) and the separators. */
function tableRows(lines) {
  const sep = (l) => /^\|[\s|:-]+\|$/.test(l.trim());
  return lines
    .filter((l, i) => l.trim().startsWith("|") && !sep(l) && !sep(lines[i + 1] ?? ""))
    .map((l) => plain(l.split("|")[1] ?? ""))
    .filter(Boolean);
}

const bullets = (lines) => lines.filter((l) => /^- \[ \] /.test(l)).map((l) => plain(l.slice(6)));

/**
 * Every rule a pass on `domain` answers for, read from the guides as they are now: the domain's
 * numbered laws, each row of its dials and each line of its checklist, and under preset glass,
 * Glass's numbered recipes and checklist for it. In the first full trial the dials found 36 of
 * 87 fixes and the checklists 8, so they stay; the pass's own steps found none and aren't listed.
 * The patterns domain adds the checklist of each kind-of-screen file in `domains/patterns/`
 * (`patterns/shell-check-3`); `screens` keeps just the files named (`shell`, `lists-and-tables`)
 * for a product that has no timelines or agents. `only` keeps just the ids named (`law-3` or
 * `type/law-3`), for the recheck.
 */
export function screenFiles() {
  const dir = join(SKILL, "domains", "patterns");
  return readdirSync(dir).filter((f) => f.endsWith(".md") && f !== "guide.md").map((f) => f.slice(0, -3)).sort();
}

export function items(domain, { preset = null, only = null, screens = null } = {}) {
  if (!DOMAINS.includes(domain)) throw new Error(`unknown domain "${domain}" (one of ${DOMAINS.join(", ")})`);
  const guide = readFileSync(join(SKILL, "domains", domain, "guide.md"), "utf8");
  const list = [];
  for (const l of section(guide, "Laws").split("\n")) {
    const named = l.match(/^### `[a-z]+\.([a-z0-9-]+)` (.+)/);
    if (named) list.push({ id: `${domain}/law-${named[1]}`, title: clip(plain(named[2])) });
    const m = !named && l.match(/^### (\d+)\. (.+)/);
    if (m) list.push({ id: `${domain}/law-${m[1]}`, title: clip(plain(m[2])) });
  }
  tableRows(section(guide, "Dials").split("\n")).forEach((t, i) => list.push({ id: `${domain}/dial-${i + 1}`, title: clip(t) }));
  bullets(section(guide, "Checklist").split("\n")).forEach((t, i) => list.push({ id: `${domain}/check-${i + 1}`, title: clip(t) }));
  if (domain === "patterns") {
    const all = screenFiles();
    const unknownScreens = (screens ?? []).filter((f) => !all.includes(f));
    if (unknownScreens.length) throw new Error(`--screens names files patterns doesn't have: ${unknownScreens.join(", ")} (one of ${all.join(", ")})`);
    for (const file of screens?.length ? all.filter((f) => screens.includes(f)) : all) {
      const text = readFileSync(join(SKILL, "domains", "patterns", `${file}.md`), "utf8");
      bullets(section(text, "Checklist").split("\n")).forEach((t, i) => list.push({ id: `patterns/${file}-check-${i + 1}`, title: clip(t) }));
    }
  }
  const glass = join(SKILL, "glass", domain, "guide.md");
  if (preset === "glass" && existsSync(glass)) {
    const text = readFileSync(glass, "utf8");
    for (const l of text.split("\n")) {
      const m = l.match(/^## (\d+)\. (.+)/);
      if (m) list.push({ id: `glass-${domain}/rule-${m[1]}`, title: clip(plain(m[2])) });
    }
    bullets(section(text, "Checklist").split("\n")).forEach((t, i) => list.push({ id: `glass-${domain}/check-${i + 1}`, title: clip(t) }));
  }
  if (!only?.length) return list;
  const wanted = new Set(only.map((id) => (id.includes("/") ? id : `${domain}/${id}`)));
  const unknown = [...wanted].filter((id) => !list.some((it) => it.id === id));
  if (unknown.length) throw new Error(`--only names rules this ledger doesn't have: ${unknown.join(", ")}`);
  return list.filter((it) => wanted.has(it.id));
}

/**
 * The ledger item a finding's `law` lands on. A named id (`color.one-current-item`) is its own
 * law; an old number ("color law 7", from a detector rule or a report written before 0.5) goes
 * to the first law it now lives in, through `system/law-ids.json`. A number whose rule left the
 * law layer, and anything unreadable, is null.
 */
export function lawItem(law) {
  const text = String(law ?? "");
  const named = text.match(/^(type|color|layout|depth|motion|patterns)\.([a-z0-9-]+)/);
  if (named) return `${named[1]}/law-${named[2]}`;
  const to = resolveOld(text).find((d) => /^[a-z]+\.[a-z0-9-]+$/.test(d));
  return to ? to.replace(".", "/law-") : null;
}

/**
 * What the critique's audit already measured for each law (\`findings.json\` in a report folder):
 * the shared inventory every pass starts from, so a worker re-measures only what it changes.
 */
export function audited(domain, reportDir) {
  const byLaw = new Map();
  const file = join(reportDir, "findings.json");
  if (!existsSync(file)) return byLaw;
  const report = JSON.parse(readFileSync(file, "utf8"));
  for (const f of report.findings ?? []) {
    if (f.status === "dismissed" || f.status === "fixed" || f.decided) continue;
    if ((f.domain ?? String(f.rule ?? "").split("/")[0]) !== domain && !String(f.law ?? "").startsWith(domain)) continue;
    const id = lawItem(f.law) ?? `${domain}/unmapped`;
    if (!id.startsWith(`${domain}/`)) continue;
    const at = [f.page, f.viewport, f.theme].filter(Boolean).join(" ");
    if (!byLaw.has(id)) byLaw.set(id, []);
    byLaw.get(id).push(`${f.rule}${at ? ` (${at})` : ""}${f.selector ? ` ${f.selector}` : ""}: ${clip(f.evidence || f.title || "")}`);
  }
  return byLaw;
}

/**
 * What the detector already found for each law, so a pass starts from evidence instead of a search.
 * Findings are attached, not turned into verdicts: a rule covers part of a law, never all of it.
 */
export function detected(domain, { root, paths = null } = {}) {
  const found = check({ root, paths: paths ?? ["."] }).findings.filter((f) => (f.domain ?? f.rule.split("/")[0]) === domain);
  const byLaw = new Map();
  for (const f of found) {
    const id = lawItem(f.law) ?? `${domain}/unmapped`;
    const where = f.file ? `${f.file}${f.line ? `:${f.line}` : ""}` : "";
    if (!byLaw.has(id)) byLaw.set(id, []);
    byLaw.get(id).push(`${f.rule}${where ? ` ${where}` : ""}: ${clip(f.message ?? f.title ?? "")}`);
  }
  return byLaw;
}

/** A blank ledger for one pass. */
export function blank(domain, { kind = "fix", preset = null, round = null, target = null, only = null, screens = null, detector = new Map(), audit = new Map() } = {}) {
  return {
    keyline: "ledger",
    version: 1,
    domain,
    kind,
    preset,
    round,
    target,
    ...(only?.length ? { only } : {}),
    ...(screens?.length ? { screens } : {}),
    items: items(domain, { preset, only, screens }).map((it) => ({
      ...it,
      ...(detector.get(it.id) ? { detector: detector.get(it.id) } : {}),
      ...(audit.get(it.id) ? { audit: audit.get(it.id) } : {}),
      verdict: null,
      seen: "",
      evidence: "",
      why: "",
    })),
    ...(detector.get(`${domain}/unmapped`) ? { detectorUnmapped: detector.get(`${domain}/unmapped`) } : {}),
    ...(audit.get(`${domain}/unmapped`) ? { auditUnmapped: audit.get(`${domain}/unmapped`) } : {}),
    touched: [],
    outside: [],
    ...(kind === "audit" ? { findings: [] } : {}),
  };
}

/** Problems that keep a ledger from passing, and warnings that don't. */
export function verify(ledger) {
  const problems = [];
  const warnings = [];
  const expected = items(ledger.domain, { preset: ledger.preset, only: ledger.only, screens: ledger.screens });
  const byId = new Map((ledger.items ?? []).map((it) => [it.id, it]));
  const filled = (s) => typeof s === "string" && s.trim().length >= 3;

  for (const want of expected) {
    const it = byId.get(want.id);
    if (!it || it.verdict == null) {
      problems.push(`${want.id} has no verdict — ${want.title}`);
      continue;
    }
    if (!VERDICTS.includes(it.verdict)) problems.push(`${want.id}: "${it.verdict}" isn't a verdict (${VERDICTS.join(", ")})`);
    else if (it.verdict === "fixed" && ledger.kind === "audit") problems.push(`${want.id}: an audit fixes nothing; use broken`);
    else if (it.verdict === "n/a") {
      if (!filled(it.why)) problems.push(`${want.id}: n/a needs why`);
    } else {
      if (!filled(it.seen)) problems.push(`${want.id}: ${it.verdict} needs seen — what was looked at`);
      if (it.verdict !== "holds" && !filled(it.evidence)) problems.push(`${want.id}: ${it.verdict} needs evidence`);
      if (it.verdict === "broken" && ledger.kind === "fix" && !filled(it.why)) {
        problems.push(`${want.id}: broken at the end of a fix pass needs why it was left`);
      }
    }
  }
  const known = new Set(expected.map((e) => e.id));
  for (const id of byId.keys()) if (!known.has(id)) problems.push(`${id} isn't in the guides any more; make a new ledger`);

  for (const o of ledger.outside ?? []) {
    if (!DOMAINS.includes(o.domain) || !filled(o.note)) problems.push(`an outside note needs a domain and a note: ${JSON.stringify(o)}`);
  }
  // The recheck is filtered by which properties a pass changed, so each touched element says which.
  for (const t of ledger.touched ?? []) {
    if (!filled(t.where) || !Array.isArray(t.props) || !t.props.length) {
      problems.push(`a touched entry needs where and props (the properties or attributes changed): ${JSON.stringify(t)}`);
    }
  }

  const seen = new Map();
  for (const it of ledger.items ?? []) {
    if (it.verdict === "holds" && filled(it.seen)) seen.set(it.seen.trim(), (seen.get(it.seen.trim()) ?? 0) + 1);
  }
  for (const [pointer, n] of seen) {
    if (n > SAME_POINTER) warnings.push(`${n} rules "hold" on the same pointer, "${clip(pointer)}" — was each one looked at?`);
  }
  return { problems, warnings, expected: expected.length };
}

/** The few lines an orchestrator reads instead of the ledger itself. */
export function summarise(ledger, result) {
  const count = (v) => (ledger.items ?? []).filter((it) => it.verdict === v).length;
  const where = [ledger.round != null ? `round ${ledger.round}` : null, ledger.target].filter(Boolean).join(", ");
  const lines = [
    `${ledger.domain} ${ledger.kind}${where ? ` (${where})` : ""}: ${result.expected} rules — ` +
      `${count("holds")} hold, ${count("fixed")} fixed, ${count("broken")} broken, ${count("n/a")} n/a; ` +
      `${(ledger.touched ?? []).length} touched, ${(ledger.outside ?? []).length} for other domains` +
      (ledger.findings ? `, ${ledger.findings.length} findings` : ""),
  ];
  for (const it of ledger.items ?? []) {
    if (it.verdict === "broken") lines.push(`  broken ${it.id}: ${clip(it.evidence)}${it.why ? ` — left: ${clip(it.why)}` : ""}`);
  }
  for (const t of ledger.touched ?? []) lines.push(`  touched ${t.where ?? "?"}: ${clip(t.what ?? "")}`);
  for (const o of ledger.outside ?? []) lines.push(`  for ${o.domain}: ${o.where ? `${o.where} — ` : ""}${clip(o.note ?? "")}`);
  for (const w of result.warnings) lines.push(`  warning: ${w}`);
  for (const p of result.problems) lines.push(`  missing: ${p}`);
  lines.push(result.problems.length ? `  NOT DONE: ${result.problems.length} to answer` : "  complete");
  return lines.join("\n");
}

/**
 * Add audit ledgers' findings to the report's findings.json, once each. Takes the ledgers
 * named, or every one in <dir>/passes/audit; skips any that don't pass `verify`.
 * A code-alone audit has no findings.json yet, so one is started.
 */
export function merge(dir, files = null) {
  const file = join(dir, "findings.json");
  const report = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : { version: 1, kind: "audit", findings: [] };
  report.findings ??= [];
  const key = dedupeKey; // the report's own rule for one finding, so merge and report agree
  const have = new Set(report.findings.map(key));
  const passes = join(dir, "passes", "audit");
  const ledgers =
    files ?? (existsSync(passes) ? readdirSync(passes).filter((n) => n.endsWith(".json")).sort().map((n) => join(passes, n)) : []);
  let added = 0;
  const skipped = [];
  for (const path of ledgers) {
    const ledger = JSON.parse(readFileSync(path, "utf8"));
    if (verify(ledger).problems.length) {
      skipped.push(path);
      continue;
    }
    (ledger.findings ?? []).forEach((f, i) => {
      if (!f.rule || !f.title || have.has(key(f))) return;
      have.add(key(f));
      report.findings.push({ kind: "audit", domain: ledger.domain, status: "open", ...f, id: f.id ?? `${ledger.domain}-j${i + 1}` });
      added++;
    });
  }
  writeFileSync(file, `${JSON.stringify(report, null, 2)}\n`);
  return { added, skipped };
}

const USAGE = "usage: ledger.mjs new <domain> --kind fix|audit … | check <file …> [--json] | merge <report dir> [ledger …]";
const SPECS = {
  new: { values: ["kind", "root", "target", "preset", "round", "report", "out", "from"], lists: ["only", "screens"], switches: ["no-detector"] },
  check: { switches: ["json"] },
  merge: {},
};

function run(argv) {
  const [cmd, ...rest] = argv;
  if (!SPECS[cmd]) {
    console.error(USAGE);
    return 2;
  }
  const opts = parseOrExplain(`ledger ${cmd}`, rest, SPECS[cmd]);
  if (!opts) return 2;
  if (opts.help) {
    console.log(USAGE);
    return 0;
  }
  if (cmd === "new") {
    const domain = opts._[0];
    const kind = opts.kind ?? "fix";
    if (!["fix", "audit"].includes(kind)) throw new Error(`--kind is fix or audit, not "${kind}"`);
    const root = opts.root ?? ".";
    // A target in one of ## Profile's areas is judged by that area's preset; a route by its route area.
    const target = opts.target;
    const design = readDesign(root);
    const area = target?.startsWith("/") ? design.presetForPage(target, null) : target ? design.presetFor(target) : design.preset;
    const preset = opts.preset ?? area ?? null;
    const round = opts.round;
    // The detector's findings for this domain, on the target when it is a path, else the whole project.
    const paths = target && !target.startsWith("/") && existsSync(join(root, target)) ? [target] : null;
    const detector = opts["no-detector"] ? new Map() : detected(domain, { root, paths });
    // The critique's measurements, attached to the law each cites: the inventory every pass starts from.
    const audit = opts.from ? audited(domain, resolve(root, opts.from)) : new Map();
    const only = splitList(opts.only);
    const screens = splitList(opts.screens);
    const ledger = blank(domain, { kind, preset, round: round == null ? null : Number(round), target, only, screens, detector, audit });
    const report = resolve(root, opts.report ?? "keyline-report");
    const out = opts.out
      ? resolve(root, opts.out)
      : join(report, "passes", kind === "audit" ? "audit" : round != null ? `round-${round}` : ".", `${domain}.json`);
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, `${JSON.stringify(ledger, null, 2)}\n`);
    const leads = (key) => ledger.items.filter((it) => it[key]).length;
    console.log(
      `${out}: ${ledger.items.length} rules to answer${preset ? ` (preset ${preset})` : ""}, ` +
        `${leads("detector")} with detector findings, ${leads("audit")} with the audit's measurements`
    );
    return 0;
  }
  if (cmd === "check") {
    const files = opts._;
    if (!files.length) throw new Error("check needs a ledger file");
    let failed = 0;
    const all = [];
    for (const f of files) {
      const ledger = JSON.parse(readFileSync(f, "utf8"));
      const result = verify(ledger);
      if (result.problems.length) failed++;
      if (opts.json) all.push({ file: f, ...result });
      else console.log(summarise(ledger, result));
    }
    if (opts.json) console.log(JSON.stringify(all, null, 2));
    return failed ? 1 : 0;
  }
  if (cmd === "merge") {
    const [dir = "keyline-report", ...named] = opts._;
    const { added, skipped } = merge(dir, named.length ? named : null);
    console.log(`${added} findings added to ${join(dir, "findings.json")}`);
    for (const s of skipped) console.log(`  skipped ${s}: its ledger isn't complete (run check)`);
    return skipped.length ? 1 : 0;
  }
}

if (isMain(import.meta.url)) {
  try {
    process.exitCode = run(process.argv.slice(2));
  } catch (e) {
    console.error(`ledger: ${e.message}`);
    process.exitCode = 2;
  }
}
