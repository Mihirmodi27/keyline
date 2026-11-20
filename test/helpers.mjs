/**
 * What the root tests share: a temporary project, a git repository, a
 * DESIGN.md, the command line, and the fixtures. Not a test file itself
 * (`npm test` runs *.test.mjs).
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/** The repository's root, and the skill's scripts in it. */
export const ROOT = fileURLToPath(new URL("..", import.meta.url));
export const SCRIPTS = join(ROOT, "plugins/keyline/skills/keyline/scripts");
const CLI = join(ROOT, "bin/keyline.mjs");

/** A fixture's folder, under test/fixtures. */
export const fixture = (name) => join(ROOT, "test/fixtures", name);

/** Write `files` (path → text) under `root`, making folders as needed. */
export function writeFiles(root, files) {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
}

/**
 * A project in a new temporary folder: a fixture's files when `from` names
 * one, then `files` (path → text) written over them.
 */
export function project(files = {}, { from } = {}) {
  const root = mkdtempSync(join(tmpdir(), "keyline-test-"));
  if (from) cpSync(fixture(from), root, { recursive: true });
  writeFiles(root, files);
  return root;
}

/** Run git in `cwd`, failing the test if git does. Returns what it printed. */
export function git(cwd, ...args) {
  const r = spawnSync("git", args, { cwd, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout;
}

/** A project (as project() makes it) in a new git repository on `main`, committing as `user`, unsigned. Nothing is committed yet. */
export function gitRepo(files = {}, { from, user = "t" } = {}) {
  const root = project(files, { from });
  git(root, "init", "-q", "-b", "main");
  git(root, "config", "user.name", user);
  git(root, "config", "user.email", "t@example.com");
  git(root, "config", "commit.gpgsign", "false");
  return root;
}

/**
 * Run the keyline command line (bin/keyline.mjs), or `script` instead, with
 * colour off. `cwd`, `env` and `input` are spawnSync's.
 */
export function cli(args, { cwd, env = process.env, input, script = CLI } = {}) {
  return spawnSync(process.execPath, [script, ...args], { cwd, input, encoding: "utf8", env: { ...env, NO_COLOR: "1" } });
}

/**
 * An environment whose agent homes are a new temporary folder, so a test
 * never reads or writes this machine's Claude Code or Codex settings, and
 * whose guard is on.
 */
export function isolated() {
  const home = mkdtempSync(join(tmpdir(), "keyline-home-"));
  return {
    ...process.env,
    HOME: home,
    USERPROFILE: home,
    XDG_CONFIG_HOME: join(home, ".config"),
    CLAUDE_CONFIG_DIR: join(home, ".claude"),
    CODEX_HOME: join(home, ".codex"),
    CLAUDE_PROJECT_DIR: "",
    KEYLINE_GUARD: "",
  };
}

/**
 * A DESIGN.md: a title, the ## Profile table with the preset (`product`
 * unless given; null leaves the row out) and any other `profile` rows, then
 * each of `sections` as a `## name` heading over its text.
 */
export function designMd({ preset = "product", profile = {}, sections = {} } = {}) {
  const rows = { ...(preset ? { Preset: `\`${preset}\`` } : {}), ...profile };
  let md = `# Design system\n\n## Profile\n\n| | |\n|---|---|\n${Object.entries(rows)
    .map(([k, v]) => `| ${k} | ${v} |\n`)
    .join("")}`;
  for (const [name, text] of Object.entries(sections)) md += `\n## ${name}\n\n${text.replace(/\n?$/, "\n")}`;
  return md;
}

/** One rule's findings in a check result. */
export const byRule = (result, rule) => result.findings.filter((f) => f.rule === rule);
