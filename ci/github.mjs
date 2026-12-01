#!/usr/bin/env node
/**
 * The detector in a pull request: the GitHub Action's own steps (action.yml).
 * It runs from the Action's checkout, so it isn't in the npm package.
 *
 *   keyline check --changed origin/main --format github     annotations on the PR's lines
 *                                                           (scripts/check/github.mjs, in the skill)
 *   node ci/github.mjs summary keyline.json                 the run as Markdown, for $GITHUB_STEP_SUMMARY
 *   node ci/github.mjs comment keyline.json [--pr N] [--repo owner/name] [--sha SHA]
 *                                                           post or update ONE summary comment on the PR
 *
 * GitHub shows at most ten errors and ten warnings per step as annotations;
 * the summary carries the rest.
 *
 * `comment` uses the `gh` CLI with GH_TOKEN (the workflow's GITHUB_TOKEN is
 * enough, with `pull-requests: write`). It finds its own earlier comment by a
 * hidden marker and edits it, so a PR never collects one comment per push.
 * keyline.json is `keyline check --json` output (or --json-file).
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { parseArgs } from "../plugins/keyline/skills/keyline/scripts/check/args.mjs";
import { isMain } from "../plugins/keyline/skills/keyline/scripts/check/cli.mjs";
import { countsLine, plural } from "../plugins/keyline/skills/keyline/scripts/check/findings.mjs";
import { toAnnotate } from "../plugins/keyline/skills/keyline/scripts/check/github.mjs";

export const MARKER = "<!-- keyline-check -->";

/** How many findings the summary lists; the rest are a count and the command that shows them. */
const TOP = 10;

const bold = (s) => `**${s}**`;
const escMd = (s) => String(s ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ");

/**
 * The run as Markdown: the counts, then the findings that matter most. With
 * `repo` and `sha`, each location links to its line.
 */
export function summary(report, { repo = null, sha = null, server = "https://github.com", prefix = report.prefix ?? "" } = {}) {
  const out = [MARKER, "### Keyline"];
  const against = report.baseline;
  const scope = report.changed ? ` in ${plural(report.changed.files, "changed file")} since \`${report.changed.base}\`` : ` in ${plural(report.files, "file")}`;
  const s = report.summary;
  if (against) {
    const n = s.new;
    out.push(`${countsLine(n, { adjective: "new", marked: bold, none: "No new errors" })}${scope} · ${against.still} still · ${against.fixed} fixed, against \`${against.file}\`.`);
  } else {
    const total = s.error + s.warning + s.info;
    out.push(total ? `${countsLine(s, { marked: bold, none: "No errors" })}${scope}.` : `Nothing the detector can see${scope}.`);
  }

  const shown = toAnnotate(report.findings);
  if (shown.length) {
    const link = (f) => {
      const path = `${prefix}${f.file}`;
      const text = `${path}${f.line ? `:${f.line}` : ""}`;
      return repo && sha ? `[${escMd(text)}](${server}/${repo}/blob/${sha}/${path.split("/").map(encodeURIComponent).join("/")}${f.line ? `#L${f.line}` : ""})` : `\`${escMd(text)}\``;
    };
    out.push("", "| | Rule | Where | |", "|---|---|---|---|");
    for (const f of shown.slice(0, TOP)) out.push(`| ${f.severity} | \`${f.rule}\` | ${link(f)} | ${escMd(f.message)} |`);
    if (shown.length > TOP) out.push("", `…and ${shown.length - TOP} more. Run \`npx trykeyline check${report.changed ? ` --changed ${report.changed.base}` : ""}${against ? " --baseline" : ""}\` to see them all.`);
  }
  if (against && report.fixed?.length) {
    out.push("", `<details><summary>Fixed since the baseline (${report.fixed.length})</summary>`, "");
    for (const f of report.fixed.slice(0, 50)) out.push(`- \`${f.rule}\` ${escMd(`${prefix}${f.file}:${f.line}`)}`);
    if (report.fixed.length > 50) out.push(`- …and ${report.fixed.length - 50} more`);
    out.push("", "</details>");
  }
  if (against && against.fixed && !against.new) out.push("", "Re-save the baseline (`npx trykeyline check --baseline save`) so fixed findings can't come back unnoticed.");
  return out.join("\n") + "\n";
}

/* ── The PR comment ─────────────────────────────────────────────────────── */

function gh(args, { input } = {}) {
  return execFileSync("gh", args, { encoding: "utf8", input, stdio: [input ? "pipe" : "ignore", "pipe", "inherit"] });
}

/** The PR number from the event that started the workflow, when there is one. */
function prFromEvent(path = process.env.GITHUB_EVENT_PATH) {
  try {
    const event = JSON.parse(readFileSync(path, "utf8"));
    return event.pull_request?.number ?? (event.issue?.pull_request ? event.issue.number : null);
  } catch {
    return null;
  }
}

/**
 * Post the summary as the PR's Keyline comment, or edit the one already
 * there. A clean run with no earlier comment posts nothing.
 */
export function comment(report, { repo, pr, sha, server, run = gh, log = (m) => console.log(m) }) {
  const body = summary(report, { repo, sha, server });
  const ids = run(["api", `repos/${repo}/issues/${pr}/comments`, "--paginate", "--jq", `.[] | select(.body | contains("${MARKER}")) | .id`]).split("\n").filter(Boolean);
  const clean = report.baseline ? report.summary.new.error + report.summary.new.warning + report.summary.new.info === 0 : report.findings.length === 0;
  if (!ids.length && clean) {
    log("Nothing to report and no earlier comment: not commenting.");
    return null;
  }
  // The body goes through a file: gh reads `-F body=@file` verbatim, whatever the Markdown holds.
  const dir = mkdtempSync(join(tmpdir(), "keyline-comment-"));
  const file = join(dir, "body.md");
  writeFileSync(file, body);
  try {
    if (ids.length) {
      run(["api", "-X", "PATCH", `repos/${repo}/issues/comments/${ids[0]}`, "-F", `body=@${file}`, "--silent"]);
      log(`Updated the Keyline comment on #${pr}.`);
      return { updated: ids[0], body };
    }
    run(["api", "-X", "POST", `repos/${repo}/issues/${pr}/comments`, "-F", `body=@${file}`, "--silent"]);
    log(`Commented on #${pr}.`);
    return { created: true, body };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const USAGE = "usage: ci/github.mjs summary <keyline.json>\n       ci/github.mjs comment <keyline.json> [--pr N] [--repo owner/name] [--sha SHA]";

function main(argv) {
  const args = parseArgs(argv, { values: ["pr", "repo", "sha"] });
  const [cmd, file] = args._ ?? [];
  if (args.error || !cmd || !file || !["summary", "comment"].includes(cmd)) {
    console.error(args.error ? `ci/github.mjs: ${args.error}\n${USAGE}` : USAGE);
    return 2;
  }
  const report = JSON.parse(readFileSync(resolve(file), "utf8"));
  const repo = args.repo ?? process.env.GITHUB_REPOSITORY ?? null;
  // An Actions expression with nothing to give sets the variable to "", so an empty one falls through like an unset one.
  const sha = args.sha || process.env.KEYLINE_SHA || process.env.GITHUB_SHA || null;
  // GitHub Enterprise Server links to its own host; the runner says which.
  const server = process.env.GITHUB_SERVER_URL || undefined;
  if (cmd === "summary") {
    process.stdout.write(summary(report, { repo, sha, server }));
    return 0;
  }
  const pr = args.pr ?? prFromEvent();
  if (!repo || !pr) {
    console.error("comment needs a pull request: run it on a pull_request event, or pass --pr and --repo");
    return 2;
  }
  comment(report, { repo, pr, sha, server });
  return 0;
}

if (isMain(import.meta.url)) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (err) {
    console.error(`keyline: ${String(err?.message ?? err).split("\n")[0]}`);
    process.exitCode = 1;
  }
}
