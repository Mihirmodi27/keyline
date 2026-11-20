/**
 * The coding agents Keyline installs for: where each reads skills, in a
 * project and for the whole machine, and how the skill gets there. Shared by
 * the installer (keyline.mjs) and the guard's hook installer (guard.mjs).
 *
 * The ids and folders match the `skills` CLI (vercel-labs/skills), so a skill
 * installed either way lands in the same place. Claude Code and Windsurf read
 * their own folders; Codex, Cursor, Gemini CLI, GitHub Copilot, OpenCode and
 * most others share `.agents/skills` in a project.
 */
import { cpSync, mkdirSync, rmSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { splitList } from "../plugins/keyline/skills/keyline/scripts/check/args.mjs";

/** The skill folder this package ships, and its name wherever it's installed. */
export const SOURCE = fileURLToPath(new URL("../plugins/keyline/skills/keyline/", import.meta.url));
export const NAME = "keyline";

const home = homedir();
const configHome = process.env.XDG_CONFIG_HOME?.trim() || join(home, ".config");

/** An agent: its name, its skills folder in a project, and its home folder, where its skills for the whole machine live. */
const agent = (title, project, agentHome) => ({ title, project, home: agentHome, global: join(agentHome, "skills") });

export const TOOLS = {
  "claude-code": agent("Claude Code", ".claude/skills", process.env.CLAUDE_CONFIG_DIR?.trim() || join(home, ".claude")),
  codex: agent("Codex", ".agents/skills", process.env.CODEX_HOME?.trim() || join(home, ".codex")),
  cursor: agent("Cursor", ".agents/skills", join(home, ".cursor")),
  "gemini-cli": agent("Gemini CLI", ".agents/skills", join(home, ".gemini")),
  "github-copilot": agent("GitHub Copilot", ".agents/skills", join(home, ".copilot")),
  opencode: agent("OpenCode", ".agents/skills", join(configHome, "opencode")),
  windsurf: agent("Windsurf", ".windsurf/skills", join(home, ".codeium", "windsurf")),
  agents: agent("Any other agent that reads .agents/skills", ".agents/skills", join(home, ".agents")),
};
export const TOOL_IDS = Object.keys(TOOLS);
export const ALIASES = { claude: "claude-code", gemini: "gemini-cli", copilot: "github-copilot", other: "agents" };

/** The skills folders agents read in a project, each once, in the order above. */
export const PROJECT_FOLDERS = [...new Set(Object.values(TOOLS).map((t) => t.project))];

/**
 * Agent names as given (`--tool codex,claude`, repeatable) with their ids,
 * aliases resolved. A name that isn't an agent keeps its own id, so each
 * caller refuses it in its own words.
 * @returns {{ name: string, id: string }[]}
 */
export function parseTools(values) {
  return splitList(values).map((name) => ({ name, id: ALIASES[name] ?? name }));
}

/**
 * Copy the skill to `target` (the skill's own folder, ending in /keyline),
 * replacing what's there. Always a copy, never a symlink, so an agent reads
 * real files.
 */
export function copySkill(target) {
  mkdirSync(dirname(target), { recursive: true });
  rmSync(target, { recursive: true, force: true });
  cpSync(SOURCE, target, { recursive: true });
}
