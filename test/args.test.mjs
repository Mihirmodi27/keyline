import { test } from "node:test";
import assert from "node:assert/strict";
import { parseArgs, splitList } from "../plugins/keyline/skills/keyline/scripts/check/args.mjs";
import { parseCheckArgs } from "../plugins/keyline/skills/keyline/scripts/check.mjs";

const SPEC = { values: ["base", "root"], lists: ["ignore"], switches: ["json", "headed"], aliases: { b: "base", agent: "base" } };

test("values, lists and switches, in either spelling, with the words left in order", () => {
  const o = parseArgs(["report", "--base", "http://x/?a=b&c=d", "--json", "--ignore=a", "dir", "--ignore", "b"], SPEC);
  assert.deepEqual(o, { _: ["report", "dir"], ignore: ["a", "b"], base: "http://x/?a=b&c=d", json: true });
  assert.equal(parseArgs(["--base=http://x/?a=b&c=d"], SPEC).base, "http://x/?a=b&c=d", "split at the first = only");
  assert.deepEqual(parseArgs(["-h"], SPEC), { _: [], ignore: [], help: true });
  assert.deepEqual(parseArgs([], SPEC).ignore, [], "a list nobody gave is empty");
});

test("aliases spell the same option, short or long", () => {
  assert.equal(parseArgs(["-b", "x"], SPEC).base, "x");
  assert.equal(parseArgs(["--agent=x"], SPEC).base, "x");
});

test("a typo, a missing value and a value on a switch are errors, named as written", () => {
  assert.match(parseArgs(["--bsae", "x"], SPEC).error, /^unknown option --bsae$/);
  assert.match(parseArgs(["--bsae=x"], SPEC).error, /^unknown option --bsae$/);
  assert.match(parseArgs(["-z"], SPEC).error, /^unknown option -z$/);
  assert.match(parseArgs(["--base"], SPEC).error, /^--base needs a value$/);
  assert.match(parseArgs(["--base", "--json"], SPEC).error, /^--base needs a value$/, "the next option isn't a value");
  assert.match(parseArgs(["-b"], SPEC).error, /^-b needs a value$/);
  assert.match(parseArgs(["--headed=yes"], SPEC).error, /^--headed takes no value$/);
});

test("an optional value is taken only when its test accepts the next word", () => {
  const spec = { optional: { baseline: (w) => ["save", "compare"].includes(w) } };
  assert.deepEqual(parseArgs(["--baseline"], spec), { _: [], baseline: true });
  assert.deepEqual(parseArgs(["--baseline", "save"], spec), { _: [], baseline: "save" });
  assert.deepEqual(parseArgs(["--baseline", "src"], spec), { _: ["src"], baseline: true });
  assert.deepEqual(parseArgs(["--baseline=src"], spec), { _: [], baseline: "src" }, "with =, the value is whatever follows");
});

test("splitList reads comma-separated values, once or repeated", () => {
  assert.deepEqual(splitList(["a,b", " c ", ""]), ["a", "b", "c"]);
  assert.deepEqual(splitList("a, b"), ["a", "b"]);
});

test("the detector's options keep their documented spellings", () => {
  const o = parseCheckArgs(["src", "--rule", "motion,type/weights", "--rule=layout", "--ignore", "a", "--ignore=b", "--root=r", "--json", "--json-file", "out.json", "--baseline", "save"]);
  assert.deepEqual(
    { paths: o.paths, rules: o.rules, ignores: o.ignores, root: o.root, format: o.format, json: o.json, jsonFile: o.jsonFile, baseline: o.baseline },
    { paths: ["src"], rules: ["motion", "type/weights", "layout"], ignores: ["a", "b"], root: "r", format: "json", json: true, jsonFile: "out.json", baseline: "save" },
  );
  assert.deepEqual([parseCheckArgs(["--baseline", "src"]).baseline, parseCheckArgs(["--baseline", "src"]).paths], ["compare", ["src"]], "a path after --baseline stays a path");
  assert.equal(parseCheckArgs(["--baseline-file", "ci/b.json"]).baseline, "compare");
  assert.deepEqual([parseCheckArgs(["--changed"]).changed, parseCheckArgs(["--changed"]).changedMaybePath], ["HEAD", false]);
  assert.deepEqual([parseCheckArgs(["--changed", "main"]).changed, parseCheckArgs(["--changed", "main"]).changedMaybePath], ["main", true], "a word after --changed may be a path");
  assert.equal(parseCheckArgs(["--changed=main"]).changedMaybePath, false, "--changed=<ref> is always a commit");
  assert.equal(parseCheckArgs(["--changed", "--json"]).changed, "HEAD");
  assert.match(parseCheckArgs(["--bogus"]).error, /unknown option --bogus \(try --help\)/);
  assert.match(parseCheckArgs(["--json", "--format", "github"]).error, /disagree/);
});
