import { test } from "node:test";
import assert from "node:assert/strict";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { collect, ignoredBy, MARKUP, STYLE, walk } from "../plugins/keyline/skills/keyline/scripts/check/files.mjs";
import { check } from "../plugins/keyline/skills/keyline/scripts/check.mjs";
import { SCRIPTS, byRule, cli, project } from "./helpers.mjs";

/** scan.mjs's JSON inventory of `root`. */
const scan = (root, ...args) => JSON.parse(cli([root, "--json", ...args], { script: join(SCRIPTS, "scan.mjs") }).stdout);

/** A project tree where every file says `@layer`, so scan's signal for it lists every file scanned. */
const tree = (files) => project(Object.fromEntries(files.map((f) => [f, "/* @layer */\n"])));

test("an ignore drops a path and what's inside it, never a sibling that shares its prefix", () => {
  const ignored = ignoredBy(["src/content", "./docs/"]);
  assert.ok(ignored("src/content"));
  assert.ok(ignored("src/content/post.tsx"));
  assert.ok(!ignored("src/contentful/client.tsx"));
  assert.ok(ignored("docs/a.tsx"));
  assert.ok(!ignored("docsite/a.tsx"));

  const root = tree(["src/content/post.tsx", "src/contentful/client.tsx"]);
  try {
    const rels = walk(root, { accept: MARKUP, ignores: ["src/content"] }).map((f) => f.rel);
    assert.deepEqual(rels, ["src/contentful/client.tsx"]);
    assert.deepEqual(scan(root, "--ignore", "src/content").signals["css layers"], ["src/contentful/client.tsx"]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("scan and check read the same files, bar the extras an inventory wants", () => {
  const root = tree([
    "src/App.tsx", "src/styles.css", "src/content/post.tsx", "src/contentful/client.tsx", ".storybook/preview.tsx",
    // Skipped by both: dependencies, build output, dot-folders, reports, generated and test files.
    "node_modules/pkg/index.css", "dist/app.css", ".next/page.css", "keyline-report/index.html", "smoke-report/index.html",
    "public/site.css", "src/Button.test.tsx", "src/Button.stories.tsx", "src/bundle.min.css", "src/types.d.ts",
    // Read by scan only: a config can declare the theme, and Stylus or CommonJS can hold values.
    "tailwind.config.js", "src/theme.styl", "src/tokens.cjs",
  ]);
  try {
    const checked = collect(root, [root], ["src/content"]).map((f) => f.rel).sort();
    assert.deepEqual(checked, [".storybook/preview.tsx", "src/App.tsx", "src/contentful/client.tsx", "src/styles.css"]);
    assert.equal(check({ root, ignores: ["src/content"] }).files, checked.length);

    const inventory = scan(root, "--ignore", "src/content");
    const scanned = [...inventory.signals["css layers"]].sort();
    assert.equal(inventory.filesScanned, scanned.length);
    const extras = ["src/theme.styl", "src/tokens.cjs", "tailwind.config.js"];
    assert.deepEqual(scanned.filter((f) => !extras.includes(f)), checked, "with the same extensions, the same files");
    assert.deepEqual(scanned.filter((f) => extras.includes(f)), extras);

    // And with the detector's extensions and skips, the shared walker is the detector's walk.
    const same = walk(root, { accept: new Set([...STYLE, ...MARKUP]), ignores: ["src/content"] }).map((f) => f.rel).filter((f) => f !== "tailwind.config.js").sort();
    assert.deepEqual(same, checked);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("scan finds the reduced-motion signals the detector accepts, Motion's reducedMotion setting among them", () => {
  const root = project({ "App.tsx": '<MotionConfig reducedMotion="user"><a className="transition-opacity" /></MotionConfig>\n' });
  try {
    assert.deepEqual(scan(root).signals["a11y: prefers-reduced-motion"], ["App.tsx"]);
    assert.deepEqual(byRule(check({ root }), "motion/reduced-motion"), [], "and the detector agrees");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
