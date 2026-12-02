import { test } from "node:test";
import assert from "node:assert/strict";
import { check } from "../plugins/keyline/skills/keyline/scripts/check.mjs";
import { byRule, designMd, project } from "./helpers.mjs";

const theme = '@import "tailwindcss";\n@theme {\n  --text-*: initial;\n  --text-xs: 12px;\n  --text-base: 14px;\n  --radius-*: initial;\n  --radius-card: 12px;\n}\n';
const page = 'export const A = () => <p className="text-lg text-base rounded-xl rounded-card text-gray-500 shadow-lg">x</p>;\n';

test("a class off a scale the project reset compiles to nothing, and is said so", () => {
  const r = check({ root: project({ "DESIGN.md": designMd(), "src/app.css": theme, "src/A.tsx": page }) });
  assert.deepEqual(byRule(r, "type/off-scale-class").map((f) => f.message.match(/`([^`]+)`/)[1]), ["text-lg"], "text-base is on the scale; a colour isn't a size");
  assert.deepEqual(byRule(r, "layout/off-scale-class").map((f) => f.message.match(/`([^`]+)`/)[1]), ["rounded-xl"]);
  assert.deepEqual(byRule(r, "depth/off-scale-class"), [], "shadows weren't reset, so Tailwind's defaults still exist");
});

test("without a reset, Tailwind's default scale is the scale", () => {
  const r = check({ root: project({ "DESIGN.md": designMd(), "src/app.css": '@import "tailwindcss";\n', "src/A.tsx": page }) });
  assert.deepEqual([...byRule(r, "type/off-scale-class"), ...byRule(r, "layout/off-scale-class")], []);
});

test("checking one file still reads the theme the rest of the project resets", () => {
  const root = project({ "DESIGN.md": designMd(), "src/app.css": theme, "src/A.tsx": page });
  const r = check({ root, paths: ["src/A.tsx"] });
  assert.equal(byRule(r, "type/off-scale-class").length, 1);
});
