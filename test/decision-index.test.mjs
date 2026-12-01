import { test } from "node:test";
import assert from "node:assert/strict";
import { check, rows } from "../plugins/keyline/skills/keyline/scripts/decisions.mjs";

test("every decision in the index names an owner that exists in the rulebook", () => {
  const { rows: n, problems } = check();
  assert.ok(n >= 50, `the index lists ${n} decisions`);
  assert.deepEqual(problems, []);
});

test("an owner that doesn't exist, a row with none and a repeated decision all fail", () => {
  const text = [
    "| Decision | Owner | Then |",
    "|---|---|---|",
    "| How is the current item marked? | `color.one-current-item` · dial: color \"Current location\" | — |",
    "| How is the current item marked? | `color.no-such-law` | — |",
    "| What size is a toast? | dial: motion \"No such dial\" | — |",
    "| Where does Back sit? | rule: forms-and-onboarding \"No such rule\" | — |",
    "| Who decides this? | nobody | — |",
  ].join("\n");
  assert.equal(rows(text).length, 5);
  const { problems } = check(text);
  assert.ok(problems.some((p) => /no law color\.no-such-law/.test(p)));
  assert.ok(problems.some((p) => /no motion dial "No such dial"/.test(p)));
  assert.ok(problems.some((p) => /no rule "No such rule"/.test(p)));
  assert.ok(problems.some((p) => /names no owner/.test(p)));
  assert.ok(problems.some((p) => /is also on line/.test(p)));
  assert.equal(problems.length, 5);
});
