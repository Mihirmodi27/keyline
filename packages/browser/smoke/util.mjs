/**
 * Small things every smoke pass shares: a worker pool, a fresh page, a watched
 * click and Escape after it, steps in words, and finding the source.
 */
import { existsSync, readFileSync } from "node:fs";
import { walk } from "trykeyline/check/files";
import { VIEWPORTS, listen } from "../browse/capture.mjs";
import { goto } from "../browse/util.mjs";
import { PAGE } from "./page.mjs";

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** "the form" → "The form", to start a title. */
export const cap = (s) => s[0].toUpperCase() + s.slice(1);

/** Run `fn` over `items`, `n` at a time. */
export async function pool(items, n, fn) {
  const out = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i], i);
    }
  };
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, worker));
  return out;
}

/** Open a route in a fresh page and let it settle. Returns the page, its log and the response status, or the error. */
export async function open(context, { base, route }) {
  const page = await context.newPage();
  const log = listen(page, new URL(base).origin);
  page.on("dialog", (d) => d.dismiss().catch(() => {}));
  return { page, log, ...(await goto(page, new URL(route, base).href)) };
}

/** Find a control from the inventory again on `page` and mark it `[data-keyline-target]`. Null when it's gone. */
export function mark(page, c) {
  return page.evaluate(PAGE.mark, { match: { sel: c.sel, text: c.text, tag: c.tag } }).catch(() => null);
}

/**
 * Click the marked control and watch what it does: start watching the page,
 * let `baseline` ms pass so whatever moves on its own (a clock, a carousel)
 * is known as noise, arm the watcher, then click. `armed()` runs between
 * arming and the click, for the caller's own listeners. Returns what the
 * watcher saw at arming (`{ words }`), or throws what the click threw.
 */
export async function clickMarked(page, { baseline = 350, armed } = {}) {
  await page.evaluate(PAGE.watch).catch(() => {});
  await sleep(baseline);
  const before = await page.evaluate(PAGE.arm).catch(() => null);
  armed?.();
  await page.locator("[data-keyline-target]").first().click({ timeout: 2500 });
  return before;
}

/**
 * Press Escape on what a click opened, and look again. `read` is the
 * watcher's read after the click. Still open means more overlays than before
 * the click, or the control's aria-expanded still "true" when the click is
 * what made it so. Returns `{ open, after }` (after: overlays, expanded, and
 * where focus is), or null when the page can't be read.
 */
export async function escapeCloses(page, read) {
  await page.keyboard.press("Escape");
  await sleep(400);
  const after = await page.evaluate(PAGE.afterEscape).catch(() => null);
  if (!after) return null;
  const open = after.overlays.length > read.overlaysBefore || (read.expandedBefore !== "true" && after.expanded === "true");
  return { open, after };
}

/** The first step of every reproduction. */
export function openStep(route, viewport = "desktop") {
  const vp = VIEWPORTS[viewport];
  return `Open ${route} at ${viewport} width (${vp.width}×${vp.height})`;
}

/** How a person would name a control in a step: its words, then what it is. */
export function describe(c) {
  const what = c.kind === "link" ? "link" : c.role ? c.role : c.tag === "summary" ? "disclosure" : c.kind === "pointer" ? `clickable ${c.tag}` : "button";
  const words = c.text ? `“${c.text}”` : "with no name";
  return `the ${what} ${words}`;
}

/** URL without a bare trailing "#", so `href="#"` doesn't count as moving. */
export function normalUrl(u) {
  return String(u ?? "").replace(/#$/, "");
}

export function pathOf(url, base) {
  try {
    const u = new URL(url, base);
    return u.origin === new URL(base).origin ? u.pathname + u.search + u.hash : u.href;
  } catch {
    return url;
  }
}

/* ── Pointing at the source ──────────────────────────────────────────────── */

const SOURCE = new Set([".html", ".htm", ".js", ".jsx", ".ts", ".tsx", ".vue", ".svelte", ".astro", ".md", ".mdx"]);

/**
 * Find where an element is written, by its id, its text or a class from its
 * selector. Cheap and best-effort: the first file and line that mentions it.
 * Files are walked as the detector walks them, the first time one is asked for.
 */
export function sourceFinder(root) {
  if (!root || !existsSync(root)) return () => null;
  let files = null;
  const load = () => {
    files = [];
    for (const f of walk(root, { accept: SOURCE }).slice(0, 3000)) {
      try {
        files.push({ path: f.rel, lines: readFileSync(f.abs, "utf8").split("\n") });
      } catch {
        // Unreadable: not a source to point at.
      }
    }
  };
  const find = (needle) => {
    for (const f of files) {
      const i = f.lines.findIndex((l) => l.includes(needle));
      if (i >= 0) return { file: f.path, line: i + 1 };
    }
    return null;
  };
  return ({ sel, text } = {}) => {
    if (!files) load();
    const id = sel?.match(/#([A-Za-z][\w-]*)/)?.[1];
    if (id) {
      const hit = find(`id="${id}"`) ?? find(`id='${id}'`) ?? find(`id={"${id}"}`);
      if (hit) return hit;
    }
    if (text && text.length >= 4 && text.length <= 60) {
      const hit = find(`>${text}<`) ?? find(`"${text}"`) ?? find(text);
      if (hit) return hit;
    }
    const cls = sel?.match(/\.([A-Za-z][\w-]{2,})/g)?.map((c) => c.slice(1)).filter((c) => !/^(is|has)-/.test(c));
    for (const c of cls ?? []) {
      const hit = find(`"${c}"`) ?? find(` ${c}"`) ?? find(`"${c} `) ?? find(` ${c} `);
      if (hit) return hit;
    }
    return null;
  };
}
