/**
 * The scores out of 10: the numbers a person reads first, drafted from the six
 * domain scores (0–4) and held under caps that come from evidence. The audit
 * drafts them; the agent settles them (commands/audit.md); the report renders
 * them and recomputes the caps, so a score settled above them shows as such.
 *
 * There are two, from the same draft:
 *
 *   ship score     `score` in findings.json: held under every cap
 *   design score   `designScore`: held only under the caps polish can lift
 *
 * Every cap names its `owner`, who can lift it:
 *
 *   "polish"   a law polish can fix: contrast, type, layout, overflow …
 *   "call"     needs the product owner's call: a dead click, a broken link,
 *              a console error (the flow and runtime domains)
 *   "app"      needs a running app or an account, such as a page behind
 *              sign-in with no test account
 *
 * A finding's own `owner` always wins over its domain's. A finding the owner
 * chose to keep (status "accepted", a call answered "keep it") still caps the
 * scores its owner's cap holds, in a cap of its own, "kept by your choice".
 *
 * Only fixes cap (findings.mjs's kindOf): an optional finding is the design's
 * taste and a question is the owner's to decide, so neither holds a score,
 * whatever its severity or `owner`.
 */
import { plural } from "trykeyline/check/findings";
import { DOMAIN_NAMES, isFix, isOpen } from "./findings.mjs";

/** The score out of 10 a product has to reach before it ships. */
export const SHIP = 8;

/** Who can lift a cap, in the order the report lists them at the same height. */
export const OWNERS = ["polish", "call", "app"];

/** The domains whose findings are the owner's call by default: behaviour polish isn't allowed to build. */
const CALL_DOMAINS = new Set(["flow", "runtime"]);

/** Who can lift the cap a finding holds: its own `owner`, else its domain's. */
export function ownerOf(f) {
  if (OWNERS.includes(f.owner)) return f.owner;
  return CALL_DOMAINS.has(f.domain ?? f.rule?.split("/")[0]) ? "call" : "polish";
}

const named = (ds) => ds.map((d) => DOMAIN_NAMES[d]?.toLowerCase() ?? d).join(", ");

/** The caps open findings set, by severity: one per owner, and the ones kept by choice apart. */
const SEVERITY_CAPS = [
  { severity: "error", max: 6, noun: "error", feel: "broken for someone" },
  { severity: "warning", max: 7, noun: "warning", feel: "a law a reader feels" },
];

/**
 * What holds the scores out of 10 down, whatever the judgement: each cap is
 * evidence a reader would meet, `{ max, owner, why }`, lowest first. The
 * agent settling a score may go lower than its lowest cap, never higher.
 *
 * `pages` is how many pages the run covers. A domain at 2 is a law felt
 * across the product, so its cap needs more than one page: a one-screen run
 * (one page, or --quick) doesn't get it. Left out, the run counts as the
 * whole product.
 */
export function scoreCaps(scores, findings, { pages } = {}) {
  const caps = [];
  for (const { severity, max, noun, feel } of SEVERITY_CAPS) {
    const groups = new Map();
    for (const f of findings) {
      if (!isOpen(f) || !isFix(f) || f.severity !== severity) continue;
      const key = `${ownerOf(f)} ${f.status === "accepted" ? "kept" : "open"}`;
      groups.set(key, (groups.get(key) ?? 0) + 1);
    }
    for (const kept of [false, true]) {
      for (const owner of OWNERS) {
        const n = groups.get(`${owner} ${kept ? "kept" : "open"}`);
        if (!n) continue;
        const why = kept ? `${plural(n, noun)} kept by your choice: ${feel}` : `${plural(n, `open ${noun}`)}: ${feel}`;
        caps.push({ max, owner, why });
      }
    }
  }
  // The domain scores are a designer's read of the laws, so polish lifts what they hold.
  const at = (test) => Object.entries(scores ?? {}).filter(([, s]) => test(s)).map(([d]) => d);
  const broken = at((s) => s <= 1);
  if (broken.length) caps.push({ max: 5, owner: "polish", why: `${named(broken)} not working as a system` });
  const felt = pages === undefined || pages > 1 ? at((s) => s === 2) : [];
  if (felt.length) caps.push({ max: 7, owner: "polish", why: `a law a reader feels is broken in ${named(felt)}` });
  // A stable sort: at one height, the order pushed (errors, warnings, domains; polish, call, app; kept last).
  return caps.sort((a, b) => a.max - b.max);
}

/** The caps the design score is held under: the ones polish can lift. */
export const designCaps = (caps) => caps.filter((c) => c.owner === "polish");

/**
 * A draft out of 10 from the domain scores: 2 + 2 × their mean, so all 4s is
 * 10, all 3s is 8 (ready to ship), all 2s is 6. Then held under `caps` and
 * rounded to the half point. Null with no domain scores.
 */
function draft(scores, caps) {
  const values = Object.values(scores ?? {});
  if (!values.length) return null;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  return Math.round(Math.min(2 + 2 * mean, ...caps.map((c) => c.max)) * 2) / 2;
}

/** The draft ship score, held under every cap: findings.json's `score`. `options` as scoreCaps takes them. */
export function draftScore(scores, findings, options) {
  return draft(scores, scoreCaps(scores, findings, options));
}

/** The draft design score, the same draft held only under the caps polish can lift: findings.json's `designScore`. */
export function designScore(scores, findings, options) {
  return draft(scores, designCaps(scoreCaps(scores, findings, options)));
}

/**
 * The trails of scores a new audit carries from the one before it: that run's
 * own trails and its scores, oldest first, so a polish loop shows its progress
 * (6 → 7.5 → 8.5). Only an earlier audit over the same pages counts; a run
 * over other pages starts new trails.
 *
 * `history` is the ship score's and `designHistory` the design score's, one
 * entry a round, so the two line up: a round run before the design score was
 * kept is null in `designHistory`.
 *
 * @returns {{ history: number[], designHistory: (number | null)[] }}
 */
export function scoreTrails(prev, routes) {
  const none = { history: [], designHistory: [] };
  if (prev?.kind !== "audit" || typeof prev.score !== "number") return none;
  const same = (a, b) => a.length === b.length && a.every((r, i) => r === b[i]);
  if (!same((prev.pages ?? []).map((p) => p.route).sort(), [...routes].sort())) return none;
  const history = prev.history ?? [];
  const known = (n) => (typeof n === "number" ? n : null);
  return {
    history: [...history, prev.score],
    designHistory: [...history.map((_, i) => known(prev.designHistory?.[i])), known(prev.designScore)],
  };
}
