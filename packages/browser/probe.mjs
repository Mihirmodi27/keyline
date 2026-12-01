/**
 * The page checks as plain JavaScript, for an agent driving its own browser
 * (Claude's browser, a Playwright or Chrome DevTools MCP). Each prints as one
 * expression to paste into the browser's JavaScript tool; it returns plain
 * data. No Playwright is loaded to print one.
 *
 *   keyline probe audit [--arg '{"viewport":"phone","theme":"dark","firstPass":false}']
 *   keyline probe inventory | stuck | watch | arm | read | …
 *
 * `audit` is the audit's checks; the rest are the smoke test's page functions
 * (smoke/page.mjs), one per step of a click, a Tab or a submit.
 */
import { auditProbe } from "./audit/probe.mjs";
import { HELPERS } from "./browse/inpage.mjs";
import { PAGE, expression } from "./smoke/page.mjs";

export const PROBES = ["audit", ...Object.keys(PAGE)];

/** The audit's own default: the first pass, where structure, type, copy and slop are measured too. */
const AUDIT_DEFAULT = { viewport: "desktop", theme: "light", firstPass: true };

/**
 * One pasteable expression for a probe, with the page helpers the runner
 * installs (browse/inpage.mjs) in front of it, so it names elements as the
 * runner does. The smoke test's functions carry them already.
 */
export function probeExpression(name, arg) {
  if (name === "audit") {
    return `(() => {${HELPERS}\nreturn (${auditProbe.toString()})(${JSON.stringify({ ...AUDIT_DEFAULT, ...arg })});\n})()`;
  }
  if (!PAGE[name]) throw new Error(`no probe called '${name}': one of ${PROBES.join(", ")}`);
  return expression(name, arg);
}
