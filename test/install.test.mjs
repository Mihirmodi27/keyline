import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { cli, isolated, project } from "./helpers.mjs";

/** A project and a home of its own, so installing never touches this machine's agents. */
function machine() {
  const env = isolated();
  const cwd = project();
  return { home: env.HOME, cwd, keyline: (...args) => cli(args, { cwd, env }) };
}

test("update refreshes every copy, or only --tool's, or only --user's", () => {
  const { home, cwd, keyline } = machine();
  const copies = {
    claudeProject: join(cwd, ".claude/skills/keyline"),
    codexProject: join(cwd, ".agents/skills/keyline"),
    codexUser: join(home, ".codex/skills/keyline"),
  };
  assert.equal(keyline("install", "--tool", "claude,codex").status, 0);
  assert.equal(keyline("install", "--tool", "codex", "--user").status, 0);
  for (const dir of Object.values(copies)) assert.ok(existsSync(join(dir, "SKILL.md")), dir);

  // A file the package doesn't ship marks a copy that hasn't been refreshed since.
  const mark = () => Object.values(copies).forEach((dir) => writeFileSync(join(dir, "STALE"), ""));
  const stale = () => Object.entries(copies).filter(([, dir]) => existsSync(join(dir, "STALE"))).map(([name]) => name);

  mark();
  const codex = keyline("update", "--tool", "codex");
  assert.equal(codex.status, 0, codex.stderr);
  assert.deepEqual(stale(), ["claudeProject"], "only Codex's copies, in the project and for the user");

  mark();
  assert.equal(keyline("update", "--user").status, 0);
  assert.deepEqual(stale(), ["claudeProject", "codexProject"], "only the copies for this user");

  mark();
  assert.equal(keyline("update", "-f").status, 0, "--force is accepted: an update always overwrites");
  assert.deepEqual(stale(), []);

  const none = keyline("update", "--tool", "windsurf");
  assert.equal(none.status, 0);
  assert.match(none.stdout, /isn't installed for Windsurf here or for this user/);
});
