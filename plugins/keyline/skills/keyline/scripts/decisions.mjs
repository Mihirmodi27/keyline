/**
 * Checks `system/decisions.md`, the decision index: one row per common design decision, naming
 * the one place in the rulebook that decides it. A pass looks a decision up here and reads its
 * owner, instead of reading every guide to find who has a say.
 *
 * Each row's owner cell holds one or more references, every one of which must resolve:
 *
 *   `type.size-follows-rank`                    a law id, a `### ` heading in a guide's ## Laws
 *   dial: motion "Exit duration"                a dial or Chosen once row in that domain's guide,
 *                                               matched on the start of the row's first cell
 *   rule: lists-and-tables "One header style"   a `### ` rule heading in domains/patterns/<file>.md,
 *                                               matched on its start
 *
 *   node <keyline>/scripts/decisions.mjs         list every reference that doesn't resolve
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { isMain } from "./check/cli.mjs";
import { section } from "./check/design.mjs";
import { DOMAINS, laws } from "./lint-rules.mjs";

const SKILL = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const INDEX = join(SKILL, "system", "decisions.md");

const norm = (s) => s.toLowerCase().replace(/[`*"“”]/g, "").replace(/\s+/g, " ").trim();

/** Every law id, dial name and pattern rule title the rulebook has now. */
export function owners() {
  const lawIds = new Set();
  const dials = {};
  for (const d of DOMAINS) {
    const guide = readFileSync(join(SKILL, "domains", d, "guide.md"), "utf8");
    for (const l of laws(guide)) if (l.id) lawIds.add(l.id);
    dials[d] = section(guide, "Dials")
      .split("\n")
      .filter((l) => l.trim().startsWith("|") && !/^\|[\s|:-]+\|$/.test(l.trim()))
      .map((l) => norm(l.split("|")[1] ?? ""))
      .filter(Boolean);
  }
  return { lawIds, dials };
}

function ruleTitles(file) {
  const path = join(SKILL, "domains", "patterns", `${file}.md`);
  if (!existsSync(path)) return null;
  return readFileSync(path, "utf8")
    .split("\n")
    .filter((l) => l.startsWith("### "))
    .map((l) => norm(l.slice(4)));
}

/** The rows of the index: decision, owner cell, and the line each sits on. */
export function rows(text = readFileSync(INDEX, "utf8")) {
  const out = [];
  text.split("\n").forEach((line, i) => {
    const cells = line.split("|").map((c) => c.trim());
    if (!line.trim().startsWith("|") || cells.length < 4 || /^[-:\s]+$/.test(cells[1]) || cells[1] === "Decision") return;
    out.push({ line: i + 1, decision: cells[1], owner: cells[2] });
  });
  return out;
}

export function check(text) {
  const { lawIds, dials } = owners();
  const problems = [];
  const list = rows(text);
  for (const { line, decision, owner } of list) {
    let found = 0;
    for (const [, id] of owner.matchAll(/`([a-z]+\.[a-z0-9-]+)`/g)) {
      found++;
      if (!lawIds.has(id)) problems.push(`line ${line} (${decision}): no law ${id}`);
    }
    for (const [, d, name] of owner.matchAll(/dial: ([a-z]+) "([^"]+)"/g)) {
      found++;
      if (!dials[d]) problems.push(`line ${line} (${decision}): no domain ${d}`);
      else if (!dials[d].some((row) => row.startsWith(norm(name)))) problems.push(`line ${line} (${decision}): no ${d} dial "${name}"`);
    }
    for (const [, file, title] of owner.matchAll(/rule: ([a-z-]+) "([^"]+)"/g)) {
      found++;
      const titles = ruleTitles(file);
      if (!titles) problems.push(`line ${line} (${decision}): no pattern file ${file}.md`);
      else if (!titles.some((t) => t.startsWith(norm(title)))) problems.push(`line ${line} (${decision}): no rule "${title}" in ${file}.md`);
    }
    if (!found) problems.push(`line ${line} (${decision}): names no owner`);
  }
  const seen = new Map();
  for (const { line, decision } of list) {
    const k = norm(decision);
    if (seen.has(k)) problems.push(`line ${line}: "${decision}" is also on line ${seen.get(k)}`);
    seen.set(k, line);
  }
  return { rows: list.length, problems };
}

if (isMain(import.meta.url)) {
  const { rows: n, problems } = check();
  for (const p of problems) console.log(p);
  console.log(problems.length ? `${problems.length} problems in ${n} decisions` : `${n} decisions, each with an owner that exists.`);
  process.exit(problems.length ? 1 : 0);
}
