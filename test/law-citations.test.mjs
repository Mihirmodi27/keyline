import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { RULES } from "../plugins/keyline/skills/keyline/scripts/check/rules.mjs";
import { owners } from "../plugins/keyline/skills/keyline/scripts/decisions.mjs";

const { lawIds, dials } = owners();
const norm = (s) => s.toLowerCase().replace(/[`*"“”]/g, "").replace(/\s+/g, " ").trim();

/** A citation resolves when it is a law's id, or "<domain> dial: <the start of a dial row's name>". */
function resolves(law) {
  if (lawIds.has(law)) return true;
  const dial = law.match(/^([a-z]+) dial: (.+)$/);
  return Boolean(dial && dials[dial[1]]?.some((row) => row.startsWith(norm(dial[2]))));
}

test("every detector rule cites a law or dial the rulebook has", () => {
  const bad = RULES.filter((r) => r.law && !resolves(r.law)).map((r) => `${r.id}: ${r.law}`);
  assert.deepEqual(bad, []);
  assert.ok(RULES.filter((r) => r.law).length >= 25);
});

test("every audit and sibling-page finding cites a law or dial the rulebook has", () => {
  const files = ["packages/browser/audit/probe.mjs", "packages/browser/audit/siblings.mjs", "packages/browser/smoke/hover.mjs"].filter((f) => existsSync(new URL(`../${f}`, import.meta.url)));
  const cited = files.flatMap((f) => [...readFileSync(new URL(`../${f}`, import.meta.url), "utf8").matchAll(/"((?:type|color|layout|depth|motion|patterns)(?:\.[a-z0-9-]+| dial: [^"]+))"/g)].map((m) => `${f}: ${m[1]}`));
  assert.ok(cited.length >= 20, `${cited.length} citations found`);
  assert.deepEqual(cited.filter((c) => !resolves(c.split(": ").slice(1).join(": "))), []);
  // The numbered form is gone from both: a finding names its law by id.
  for (const f of files) assert.doesNotMatch(readFileSync(new URL(`../${f}`, import.meta.url), "utf8"), /"(?:type|colou?r|layout|depth|motion|patterns) law \d+"/);
});
