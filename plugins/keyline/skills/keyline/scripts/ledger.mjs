#!/usr/bin/env node
/**
 * The pass ledger: one verdict for every rule a domain pass is held to, with no dependencies.
 *
 *   node ledger.mjs new <domain> --kind fix|audit [--root <project>] [--preset <preset>]
 *                   [--round <n>] [--target <route or file>] [--report <dir>] [--out <file>] [--no-detector]
 *                                   write a blank ledger listing every rule, read from the guides now,
 *                                   to <report dir>/passes/ (default <project>/keyline-report)
 *   node ledger.mjs check <file …> [--json]
 *                                   is every rule answered, and does every answer point at something?
 *   node ledger.mjs merge <report dir> [ledger …]
 *                                   add complete audit ledgers' findings to <report dir>/findings.json
 *
 * A pass that works from memory of a guide skips the laws it doesn't remember. The ledger
 * makes skipping visible: it lists every numbered law of the domain (and, under preset glass,
 * Glass's numbered recipes for it), with the detector's findings for each attached as leads,
 * and `check` fails until each one has a verdict:
 *
 *   holds    seen: what was looked at — a file:line, a route, a measurement
 *   broken   seen + evidence; in a fix pass, why it was left (it goes to ## Open issues)
 *   fixed    seen + evidence (fix passes only)
 *   n/a      why it doesn't apply to this target
 *
 * The script checks the form, not the judgement. It can't tell a true "holds" from a
 * rubber stamp; it can only refuse an empty one and flag one pointer reused across many.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { readDesign } from "./check/design.mjs";
import { check } from "./check.mjs";

const SKILL = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const DOMAINS = ["type", "color", "layout", "depth", "motion", "patterns"];
const VERDICTS = ["holds", "broken", "fixed", "n/a"];
/** A pointer shared by more "holds" than this reads as a rubber stamp. */
const SAME_POINTER = 5;

/** The lines of a `## Heading` section, up to the next `## `. */
function section(text, heading) {
  const out = [];
  let on = false;
  for (const line of text.split("\n")) {
    if (line.startsWith("## ")) on = line.slice(3).trim().startsWith(heading);
    else if (on) out.push(line);
  }
  return out;
}

const clip = (s) => (s.length > 120 ? `${s.slice(0, 117)}…` : s);
const plain = (s) => s.replace(/\*\*|`/g, "").trim();

/** Body rows of every table in a section: skip each header (the row before `|---`) and the separators. */
function tableRows(lines) {
  const rows = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i].trim();
    if (!l.startsWith("|") || /^\|[\s|:-]+\|$/.test(l)) continue;
    if (/^\|[\s|:-]+\|$/.test((lines[i + 1] ?? "").trim())) continue;
    rows.push(plain(l.split("|")[1] ?? ""));
  }
  return rows.filter(Boolean);
}

const bullets = (lines) => lines.filter((l) => /^- \[ \] /.test(l)).map((l) => plain(l.slice(6)));

/**
 * Every rule a pass on `domain` answers for, read from the guides as they are now: the domain's
 * numbered laws, and under preset glass, Glass's numbered recipes for it. Dials and checklist lines
 * restate a law or are what the detector checks, so they aren't listed; the laws are what get skipped.
 */
export function items(domain, { preset = null } = {}) {
  if (!DOMAINS.includes(domain)) throw new Error(`unknown domain "${domain}" (one of ${DOMAINS.join(", ")})`);
  const guide = readFileSync(join(SKILL, "domains", domain, "guide.md"), "utf8");
  const list = [];
  for (const l of section(guide, "Laws")) {
    const m = l.match(/^### (\d+)\. (.+)/);
    if (m) list.push({ id: `${domain}/law-${m[1]}`, title: clip(plain(m[2])) });
  }
  const glass = join(SKILL, "glass", domain, "guide.md");
  if (preset === "glass" && existsSync(glass)) {
    for (const l of readFileSync(glass, "utf8").split("\n")) {
      const m = l.match(/^## (\d+)\. (.+)/);
      if (m) list.push({ id: `glass-${domain}/rule-${m[1]}`, title: clip(plain(m[2])) });
    }
  }
  return list;
}

/**
 * What the detector already found for each law, so a pass starts from evidence instead of a search.
 * Findings are attached, not turned into verdicts: a rule covers part of a law, never all of it.
 */
export function detected(domain, { root, paths = null } = {}) {
  const found = check({ root, paths: paths ?? ["."] }).findings.filter((f) => (f.domain ?? f.rule.split("/")[0]) === domain);
  const byLaw = new Map();
  for (const f of found) {
    const m = String(f.law ?? "").match(/^(\w+) law (\d+)/);
    const id = m ? `${m[1]}/law-${m[2]}` : `${domain}/unmapped`;
    const where = f.file ? `${f.file}${f.line ? `:${f.line}` : ""}` : "";
    if (!byLaw.has(id)) byLaw.set(id, []);
    byLaw.get(id).push(`${f.rule}${where ? ` ${where}` : ""}: ${clip(f.message ?? f.title ?? "")}`);
  }
  return byLaw;
}

/** A blank ledger for one pass. */
export function blank(domain, { kind = "fix", preset = null, round = null, target = null, detector = new Map() } = {}) {
  return {
    keyline: "ledger",
    version: 1,
    domain,
    kind,
    preset,
    round,
    target,
    items: items(domain, { preset }).map((it) => ({
      ...it,
      ...(detector.get(it.id) ? { detector: detector.get(it.id) } : {}),
      verdict: null,
      seen: "",
      evidence: "",
      why: "",
    })),
    ...(detector.get(`${domain}/unmapped`) ? { detectorUnmapped: detector.get(`${domain}/unmapped`) } : {}),
    touched: [],
    outside: [],
    ...(kind === "audit" ? { findings: [] } : {}),
  };
}

/** Problems that keep a ledger from passing, and warnings that don't. */
export function verify(ledger) {
  const problems = [];
  const warnings = [];
  const expected = items(ledger.domain, { preset: ledger.preset });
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
  // The same element is the same finding (reports.md: the selector is how runs match); a title only when nothing else points.
  const key = (f) => [f.rule, f.page, f.selector || (f.file ? `${f.file}:${f.line ?? ""}` : f.title)].join("\u0000");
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

function flag(argv, name) {
  const i = argv.indexOf(name);
  return i === -1 ? null : (argv[i + 1] ?? null);
}

function run(argv) {
  const [cmd, ...rest] = argv;
  if (cmd === "new") {
    const domain = rest[0];
    const kind = flag(rest, "--kind") ?? "fix";
    if (!["fix", "audit"].includes(kind)) throw new Error(`--kind is fix or audit, not "${kind}"`);
    const root = flag(rest, "--root") ?? ".";
    // A target in one of ## Profile's areas is judged by that area's preset; a route by its route area.
    const target = flag(rest, "--target");
    const design = readDesign(root);
    const area = target?.startsWith("/") ? design.presetForPage(target, null) : target ? design.presetFor(target) : design.preset;
    const preset = flag(rest, "--preset") ?? area ?? null;
    const round = flag(rest, "--round");
    // The detector's findings for this domain, on the target when it is a path, else the whole project.
    const paths = target && !target.startsWith("/") && existsSync(join(root, target)) ? [target] : null;
    const detector = rest.includes("--no-detector") ? new Map() : detected(domain, { root, paths });
    const ledger = blank(domain, { kind, preset, round: round == null ? null : Number(round), target, detector });
    const report = flag(rest, "--report") ?? join(root, "keyline-report");
    const out =
      flag(rest, "--out") ??
      join(report, "passes", kind === "audit" ? "audit" : round != null ? `round-${round}` : ".", `${domain}.json`);
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, `${JSON.stringify(ledger, null, 2)}\n`);
    const leads = ledger.items.filter((it) => it.detector).length;
    console.log(`${out}: ${ledger.items.length} rules to answer${preset ? ` (preset ${preset})` : ""}, ${leads} with detector findings attached`);
    return 0;
  }
  if (cmd === "check") {
    const files = rest.filter((a) => !a.startsWith("--"));
    if (!files.length) throw new Error("check needs a ledger file");
    let failed = 0;
    const all = [];
    for (const f of files) {
      const ledger = JSON.parse(readFileSync(f, "utf8"));
      const result = verify(ledger);
      if (result.problems.length) failed++;
      if (rest.includes("--json")) all.push({ file: f, ...result });
      else console.log(summarise(ledger, result));
    }
    if (rest.includes("--json")) console.log(JSON.stringify(all, null, 2));
    return failed ? 1 : 0;
  }
  if (cmd === "merge") {
    const [dir = "keyline-report", ...named] = rest;
    const { added, skipped } = merge(dir, named.length ? named : null);
    console.log(`${added} findings added to ${join(dir, "findings.json")}`);
    for (const s of skipped) console.log(`  skipped ${s}: its ledger isn't complete (run check)`);
    return skipped.length ? 1 : 0;
  }
  console.error("usage: ledger.mjs new <domain> --kind fix|audit … | check <file …> | merge <report dir>");
  return 2;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    process.exitCode = run(process.argv.slice(2));
  } catch (e) {
    console.error(`ledger: ${e.message}`);
    process.exitCode = 2;
  }
}
