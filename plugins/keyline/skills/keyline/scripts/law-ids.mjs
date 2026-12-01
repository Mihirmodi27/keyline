/**
 * Builds `system/law-ids.json`: where every law number from before the rulebook's layers went.
 *
 * A `DESIGN.md` written against Keyline before 0.5 cites laws by number ("type law 5"). The
 * rewrite gave laws named ids and moved some laws out of the law layer altogether, into a
 * pattern, a dial or a reference. Wherever a rule now lives, its text carries a marker naming
 * the old number it took over, and this script collects them:
 *
 *   *Was type law 5.*                      a line under a law heading or a section heading
 *   | Readable floor | … (was type law 2) |  inside a dial row
 *
 * A law split in two carries the marker on both survivors. Run with `--check` to fail when an
 * old number has no destination, or a marker names a law that never existed.
 *
 *   node <keyline>/scripts/law-ids.mjs           write system/law-ids.json
 *   node <keyline>/scripts/law-ids.mjs --check   verify it, write nothing
 */
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { isMain } from "./check/cli.mjs";

const SKILL = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(SKILL, "system", "law-ids.json");

/** How many numbered laws each domain had before 0.5. Fixed: these are the numbers in the wild. */
export const OLD_LAWS = { type: 13, color: 10, layout: 13, depth: 16, motion: 15, patterns: 23 };

const DOMAIN = "(type|colou?r|layout|depth|motion|patterns)";
const MARK = new RegExp(`\\bwas\\b([^*)]*)`, "i");
const NUMBERS = new RegExp(`${DOMAIN} laws? ((?:\\d+(?:, | and |, and )?)+)`, "gi");

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (name.endsWith(".md")) out.push(p);
  }
  return out;
}

const slug = (s) => s.toLowerCase().replace(/`/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Every marker in one file, with the heading or dial row it sits under. */
function markers(file) {
  const rel = relative(SKILL, file);
  const found = [];
  let heading = null;
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const law = line.match(/^### `([a-z]+\.[a-z0-9-]+)`/);
    const head = line.match(/^#{2,4} (.+)/);
    if (law) heading = law[1];
    else if (head) heading = `${rel}#${slug(head[1])}`;
    const mark = line.match(MARK);
    if (!mark) continue;
    const isRow = line.trimStart().startsWith("|");
    const to = isRow ? `${rel} dial: ${line.split("|")[1].trim().replace(/`/g, "")}` : heading ?? rel;
    for (const m of mark[1].matchAll(NUMBERS)) {
      const domain = m[1].toLowerCase().replace("colour", "color");
      for (const n of m[2].match(/\d+/g)) found.push({ old: `${domain} law ${n}`, to });
    }
  }
  return found;
}

export function build() {
  const map = {};
  for (const file of [...walk(join(SKILL, "domains")), ...walk(join(SKILL, "reference"))]) {
    for (const { old, to } of markers(file)) (map[old] ??= []).includes(to) || map[old].push(to);
  }
  const missing = [];
  const unknown = [];
  for (const [domain, count] of Object.entries(OLD_LAWS)) {
    for (let n = 1; n <= count; n++) if (!map[`${domain} law ${n}`]) missing.push(`${domain} law ${n}`);
  }
  for (const old of Object.keys(map)) {
    const [domain, , n] = old.split(" ");
    if (!(Number(n) <= OLD_LAWS[domain])) unknown.push(old);
  }
  const sorted = Object.fromEntries(
    Object.entries(map).sort(([a], [b]) => {
      const [da, , na] = a.split(" ");
      const [db, , nb] = b.split(" ");
      return da === db ? Number(na) - Number(nb) : da.localeCompare(db);
    }),
  );
  return { map: sorted, missing, unknown };
}

/** The destinations an old law number resolves to; an empty list when it never existed. */
export function resolveOld(text) {
  if (!existsSync(OUT)) return [];
  const m = String(text).toLowerCase().replace("colour", "color").match(/(type|color|layout|depth|motion|patterns) law (\d+)/);
  return m ? (JSON.parse(readFileSync(OUT, "utf8"))[`${m[1]} law ${m[2]}`] ?? []) : [];
}

if (isMain(import.meta.url)) {
  const { map, missing, unknown } = build();
  const problems = [
    ...missing.map((m) => `${m} has no destination: add "Was ${m}" where its rule now lives`),
    ...unknown.map((u) => `${u} never existed (before 0.5 the domain had ${OLD_LAWS[u.split(" ")[0]]} laws)`),
  ];
  if (process.argv.includes("--check")) {
    for (const p of problems) console.error(p);
    if (!problems.length) console.log(`${Object.keys(map).length} old law numbers, each with a destination.`);
    process.exit(problems.length ? 1 : 0);
  }
  writeFileSync(OUT, JSON.stringify(map, null, 2) + "\n");
  console.log(`Wrote ${relative(process.cwd(), OUT)}: ${Object.keys(map).length} old law numbers.`);
  for (const p of problems) console.error(p);
}
