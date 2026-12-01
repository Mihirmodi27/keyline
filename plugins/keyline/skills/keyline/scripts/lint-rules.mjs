/**
 * Lints the rulebook against `system/layers.md`: every law has a named id and one checklist line,
 * a law states a relation and no value, a law names no web mechanics, and every file a guide
 * points to exists. Two checks keep each rule said once: a table of per-preset values lives only
 * in a guide's `## Dials`, and no file outside a law's own heading repeats its bold sentence
 * (four or more of its four-word runs) instead of pointing to its id.
 *
 *   node <keyline>/scripts/lint-rules.mjs [domain…] [--names <file>]
 *
 * `--names` reads a list of names that must never appear in the rulebook, one per line (for
 * the products a rule was learned on); the list itself stays out of the repository.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { isMain } from "./check/cli.mjs";
import { section } from "./check/design.mjs";

const SKILL = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const DOMAINS = ["type", "color", "layout", "depth", "motion", "patterns"];

/** A value in a law sentence: a number with a unit, or a bare number other than a contrast ratio. */
const VALUE = /\b\d+(?:\.\d+)?\s?(?:px|pt|dp|rem|em|ms|s|%|ch|vw|vh)\b|(?<![:\d.])\b\d{2,}\b(?!:1)/i;
/** Web mechanics a platform-neutral law shouldn't name. */
const WEB = /\b(?:css|font-size|line-height|letter-spacing|box-shadow|backdrop-filter|z-index|flexbox|tailwind|:hover|:focus-visible|@media|prefers-[a-z-]+|aria-[a-z]+|rgba?\(|oklch\()/i;
const POINTER = /`((?:domains|reference|system|glass|commands)\/[A-Za-z0-9_./-]+\.md)`/g;

function files(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) files(p, out);
    else if (name.endsWith(".md")) out.push(p);
  }
  return out;
}

/** The laws of one guide: id, title, the bold sentence, and the heading's line. */
export function laws(guide) {
  const out = [];
  const lines = section(guide, "Laws").split("\n");
  lines.forEach((l, i) => {
    const h = l.match(/^### (.+)/);
    if (!h) return;
    const named = h[1].match(/^`([a-z]+)\.([a-z0-9-]+)` (.+)/);
    const bold = lines.slice(i + 1).find((x) => /^\*\*[^*]/.test(x));
    out.push({ heading: h[1], domain: named?.[1], id: named ? `${named[1]}.${named[2]}` : null, sentence: bold?.match(/^\*\*(.+?)\*\*/)?.[1] ?? null });
  });
  return out;
}

const words = (s) => s.toLowerCase().replace(/`[^`]*`/g, " ").match(/[a-z]+/g) ?? [];
function runs(s, n = 4) {
  const w = words(s);
  const out = new Set();
  for (let i = 0; i + n <= w.length; i++) out.add(w.slice(i, i + n).join(" "));
  return out;
}
const PRESET_TABLE = /^\|.*\beditorial\b.*\bproduct\b.*\bexpressive\b.*\|\s*$/im;

export function lint(domains = DOMAINS, { names = [] } = {}) {
  const problems = [];
  const seen = new Map();
  const sentences = DOMAINS.flatMap((d) => laws(readFileSync(join(SKILL, "domains", d, "guide.md"), "utf8")).filter((l) => l.id && l.sentence).map((l) => ({ id: l.id, runs: runs(l.sentence) })));
  for (const domain of domains) {
    const path = join(SKILL, "domains", domain, "guide.md");
    const rel = relative(SKILL, path);
    const guide = readFileSync(path, "utf8");
    const list = laws(guide);
    for (const law of list) {
      if (!law.id) { problems.push(`${rel}: "### ${law.heading}" has no named id (\`${domain}.some-slug\`)`); continue; }
      if (law.domain !== domain) problems.push(`${rel}: ${law.id} is filed under ${domain}`);
      if (seen.has(law.id)) problems.push(`${rel}: ${law.id} is also in ${seen.get(law.id)}`);
      seen.set(law.id, rel);
      if (!law.sentence) problems.push(`${rel}: ${law.id} has no bold law sentence`);
      else {
        const v = law.sentence.match(VALUE);
        if (v) problems.push(`${rel}: ${law.id} states a value ("${v[0]}"); a law states a relation, and the value is a dial`);
        const w = law.sentence.match(WEB);
        if (w) problems.push(`${rel}: ${law.id} names web mechanics ("${w[0]}"); point to reference/web/ instead`);
      }
    }
    const checks = section(guide, "Checklist").split("\n").filter((l) => /^- \[ \] /.test(l)).length;
    if (list.length && checks !== list.length) problems.push(`${rel}: ${list.length} laws but ${checks} checklist lines; one line per law`);
    for (const file of [...files(join(SKILL, "domains", domain)), ...files(join(SKILL, "reference", "web", domain))]) {
      const text = readFileSync(file, "utf8");
      const rel = relative(SKILL, file);
      if (!rel.endsWith("guide.md") && PRESET_TABLE.test(text)) problems.push(`${rel}: a table of per-preset values; preset values live in the guide's ## Dials`);
      text.split("\n").forEach((line, i) => {
        if (/^### `/.test(line)) return;
        const own = /^\*\*/.test(line) && rel.endsWith("guide.md");
        const r = runs(line);
        if (r.size < 4) return;
        for (const law of sentences) {
          if (own && law.id.startsWith(`${domain}.`)) continue;
          let shared = 0;
          for (const x of law.runs) if (r.has(x)) shared++;
          if (shared >= 4 && shared / law.runs.size >= 0.25) problems.push(`${rel}:${i + 1} restates ${law.id}; point to it instead`);
        }
      });
      for (const [, target] of text.matchAll(POINTER)) {
        if (!existsSync(join(SKILL, target))) problems.push(`${relative(SKILL, file)}: points to ${target}, which doesn't exist`);
      }
      for (const name of names) {
        if (new RegExp(`\\b${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(text)) problems.push(`${relative(SKILL, file)}: names "${name}"`);
      }
    }
  }
  return problems;
}

if (isMain(import.meta.url)) {
  const args = process.argv.slice(2);
  const at = args.indexOf("--names");
  if (at > -1 && !existsSync(args[at + 1] ?? "")) {
    console.error(`--names: no file at ${args[at + 1] ?? "(none given)"}; nothing would be checked`);
    process.exit(2);
  }
  const names = at > -1 ? readFileSync(args[at + 1], "utf8").split("\n").map((s) => s.trim()).filter(Boolean) : [];
  const picked = args.filter((a, i) => DOMAINS.includes(a) && i !== at + 1);
  const problems = lint(picked.length ? picked : DOMAINS, { names });
  for (const p of problems) console.log(p);
  console.log(problems.length ? `${problems.length} problems` : "The rulebook lints clean.");
  process.exit(problems.length ? 1 : 0);
}
