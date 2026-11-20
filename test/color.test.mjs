import { test } from "node:test";
import assert from "node:assert/strict";
import { contrast, over, parseColor } from "../plugins/keyline/skills/keyline/scripts/check/color.mjs";

test("colours read in every spelling the contrast checker takes", () => {
  const white = { r: 255, g: 255, b: 255, a: 1 };
  for (const s of ["#fff", "#ffffff", "#ffffffff", "rgb(255 255 255)", "rgba(255, 255, 255, 1)", "hsl(0 0% 100%)"]) assert.deepEqual(parseColor(s), white, s);
  assert.equal(parseColor("#0008").a.toFixed(2), "0.53");
  assert.equal(parseColor("rgb(0 0 0 / 50%)").a, 0.5);
  const ok = parseColor("oklch(1 0 0)");
  assert.ok([ok.r, ok.g, ok.b].every((c) => Math.abs(c - 255) < 0.5), "oklch white is white");
  assert.throws(() => parseColor("tomato"), /can't read tomato — use hex/);
  assert.throws(() => parseColor("#12345"), /can't read #12345/);
});

test("contrast is WCAG 2's, with a translucent foreground composited first", () => {
  const black = parseColor("#000");
  const white = parseColor("#fff");
  assert.equal(contrast(black, white), 21);
  assert.equal(contrast(white, white), 1);
  assert.deepEqual(over(parseColor("rgba(0,0,0,0.5)"), white), { r: 127.5, g: 127.5, b: 127.5, a: 1 });
  assert.equal(contrast(parseColor("rgba(0,0,0,0.5)"), white).toFixed(2), contrast(over(parseColor("rgba(0,0,0,0.5)"), white), white).toFixed(2));
});
