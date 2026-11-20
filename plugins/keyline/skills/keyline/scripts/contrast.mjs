#!/usr/bin/env node
/**
 * WCAG 2 contrast ratios, with no dependencies.
 *
 *   node contrast.mjs <fg> <bg>                    one pair
 *   node contrast.mjs --ladder <bg> <fg> <fg> …    a text ladder, top tier first
 *   node contrast.mjs --min 3 <fg> <bg>            a different floor (icons, borders, focus)
 *   node contrast.mjs --over <backdrop> <fg> <bg>  a translucent background, over what's behind it
 *
 * Colours: #rgb, #rgba, #rrggbb, #rrggbbaa, rgb()/rgba(), hsl()/hsla(),
 * oklch(). A translucent foreground is composited over the background first —
 * which is the number that matters, since that's the colour the reader sees.
 * A translucent background (a glass header, a hover wash, a status tint) needs
 * --over with the opaque colour behind it; pass the worst one it can sit over.
 *
 * --ladder checks the two things a text ladder has to do at once: every tier
 * clears the floor (4.5:1 unless --min says otherwise), and the tiers stay
 * strictly descending. Passing the first while failing the second is the common
 * failure — every tier readable, and no hierarchy left between them.
 */
import { parseArgs } from "./check/args.mjs";
import { contrast, over, parseColor } from "./check/color.mjs";

function die(message) {
  console.error(`contrast: ${message}`);
  process.exit(1);
}

let backdrop = null;

/** A colour from the command line; a usage error when it can't be read. */
function parse(input) {
  try {
    return parseColor(input);
  } catch (err) {
    die(err.message);
  }
}

function ratio(fgInput, bgInput) {
  let bg = parse(bgInput);
  if (bg.a < 1) {
    if (!backdrop) die(`the background ${bgInput} is translucent — add --over <the opaque colour behind it>`);
    bg = over(bg, backdrop);
  }
  return contrast(parse(fgInput), bg);
}

const fmt = (n) => `${n.toFixed(2)}:1`;

const args = parseArgs(process.argv.slice(2), { values: ["min", "over"], switches: ["ladder"] });
if (args.error) die(`${args.error} (try --help)`);
if (args.help) {
  console.log("contrast.mjs <fg> <bg> | --ladder <bg> <fg>… | --min <n> … | --over <backdrop> …");
  process.exit(0);
}
const floor = args.min === undefined ? 4.5 : parseFloat(args.min);
if (Number.isNaN(floor)) die("--min needs a number");
if (args.over !== undefined) {
  backdrop = parse(args.over);
  if (backdrop.a < 1) die(`--over ${args.over} is translucent itself — give the opaque colour at the bottom of the stack`);
}
const ladder = Boolean(args.ladder);
const rest = args._;

if (ladder) {
  const [bg, ...tiers] = rest;
  if (!bg || tiers.length === 0) die("--ladder needs a background, then the tiers top first");
  let previous = Infinity;
  let ok = true;
  for (const tier of tiers) {
    const r = ratio(tier, bg);
    const problems = [];
    if (r < floor) problems.push(`below ${floor}:1`);
    if (r >= previous) problems.push("not below the tier above");
    if (problems.length) ok = false;
    console.log(`${problems.length ? "✗" : "✓"} ${tier.padEnd(24)} ${fmt(r).padStart(9)}${problems.length ? `  ${problems.join(", ")}` : ""}`);
    previous = r;
  }
  process.exit(ok ? 0 : 2);
}

if (rest.length !== 2) die("give a foreground and a background (or --ladder)");
const r = ratio(rest[0], rest[1]);
console.log(`${r >= floor ? "✓" : "✗"} ${fmt(r)} (floor ${floor}:1)`);
// 1:1 means the two colours came out identical — nearly always the arguments, not the design.
if (r < 1.01) console.error(`contrast: ${rest[0]} and ${rest[1]} come out as the same colour. Check the order: <fg> <bg>, or --over <backdrop> <fg> <bg>, or --ladder <bg> <fg>…`);
process.exit(r >= floor ? 0 : 2);
