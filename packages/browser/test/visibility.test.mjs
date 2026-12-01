/**
 * What each check can see. The audit and the smoke test ask "is it visible?"
 * for different jobs, and their answers differ on purpose (browse/inpage.mjs).
 * This holds each to the test it had before the two were written into one
 * source, on a page of the cases where they part: aria-hidden spinners and
 * controls, a 2px loading bar, text under an opacity-0 parent, sr-only and
 * off-page links, an off-screen carousel slide and a content-visibility:auto
 * section below the fold.
 */
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { auditProbe } from "../audit/probe.mjs";
import { openPass } from "../browse/capture.mjs";
import { serve } from "../browse/serve.mjs";
import { PAGE } from "../smoke/page.mjs";
import { browserOrSkip } from "./helpers.mjs";

const SITE = fileURLToPath(new URL("./fixtures/visibility/", import.meta.url));

/* The two tests as they were before they shared a source, word for word. */

/** audit/probe.mjs's visible. */
function auditBefore(el) {
  if (!(el instanceof Element)) return false;
  const r = el.getBoundingClientRect();
  if (r.width <= 2 || r.height <= 2) return false;
  const cs = getComputedStyle(el);
  if (cs.visibility === "hidden" || cs.display === "none" || Number(cs.opacity) === 0) return false;
  if ((cs.clip && cs.clip !== "auto") || /inset\(50%\)/.test(cs.clipPath)) return false;
  if (el.closest("[aria-hidden='true'], [hidden], [inert]")) return false;
  return true;
}

/** smoke/page.mjs's visible. */
function smokeBefore(el) {
  if (!el || !el.isConnected || el.nodeType !== 1) return false;
  const r = el.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return false;
  if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true })) return false;
  const cs = getComputedStyle(el);
  if (cs.visibility === "hidden" || cs.display === "none" || Number(cs.opacity) === 0) return false;
  const vw = document.documentElement.clientWidth;
  if (r.right <= 0 || r.left >= vw || r.bottom + window.scrollY <= 0) return false;
  if (cs.clip === "rect(0px, 0px, 0px, 0px)" || cs.clipPath === "inset(50%)") return false;
  return true;
}

/** What each check answers on a freshly loaded page at desktop width: [measurable, shown]. */
const EXPECTED = {
  "aria-hidden spinner": [false, true],
  "2px loading bar": [false, true],
  "aria-hidden button": [false, true],
  "button inside aria-hidden": [false, true],
  "button inside inert": [false, true],
  "text under an opacity-0 parent": [true, false],
  "sr-only link": [false, false],
  "link off the left edge": [true, false],
  "off-canvas nav link": [true, false],
  heading: [true, true],
  "carousel slide on screen": [true, true],
  "carousel slide off screen": [true, false],
  "content-visibility section below the fold": [true, false],
};

const answers = (page) =>
  page.evaluate(
    ({ audit, smoke }) => {
      const before = { audit: new Function(`return (${audit})`)(), smoke: new Function(`return (${smoke})`)() };
      return [...document.querySelectorAll("[data-case]")].map((el) => ({
        name: el.dataset.case,
        measurable: window.__kl.measurable(el),
        shown: window.__kl.shown(el),
        auditBefore: before.audit(el),
        smokeBefore: before.smoke(el),
      }));
    },
    { audit: auditBefore.toString(), smoke: smokeBefore.toString() },
  );

const scrollThrough = (page) =>
  page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 400) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 120));
  });

test("each check sees what it saw before: the audit's measurable, the smoke test's shown", { timeout: 60000 }, async (t) => {
  const browser = await browserOrSkip(t);
  if (!browser) return;
  const s = await serve(SITE);
  try {
    for (const viewport of ["desktop", "phone"]) {
      const context = await openPass(browser, { viewport });
      const page = await context.newPage();
      await page.goto(`${s.url}/`);
      const loaded = await answers(page);
      assert.deepEqual(loaded.map((a) => a.name).sort(), Object.keys(EXPECTED).sort(), "every case is on the page");
      if (viewport === "desktop") for (const a of loaded) assert.deepEqual([a.measurable, a.shown], EXPECTED[a.name], a.name);
      await scrollThrough(page);
      for (const a of [...loaded, ...(await answers(page))]) {
        assert.equal(a.measurable, a.auditBefore, `${viewport}: the audit measures "${a.name}" as it did`);
        assert.equal(a.shown, a.smokeBefore, `${viewport}: the smoke test sees "${a.name}" as it did`);
      }
      await context.close();
    }
  } finally {
    await browser.close();
    await s.close();
  }
});

test("through the checks themselves: loaders, controls and contrast", { timeout: 60000 }, async (t) => {
  const browser = await browserOrSkip(t);
  if (!browser) return;
  const s = await serve(SITE);
  try {
    const context = await openPass(browser, { viewport: "desktop" });
    // Each on a page of its own, as each runs in its own walk.
    const fresh = async () => {
      const page = await context.newPage();
      await page.goto(`${s.url}/`);
      return page;
    };

    // The stuck check: an aria-hidden spinner and a 2px bar are loaders a person sees.
    const stuck = await (await fresh()).evaluate(PAGE.stuck, { after: 0 });
    assert.deepEqual(stuck.map((l) => l.sel.match(/div\.([\w-]+)/)[1]).sort(), ["loading-bar", "spinner"]);

    // The clicks: controls inside aria-hidden are clicked; inside inert they can't be.
    const names = (await (await fresh()).evaluate(PAGE.inventory)).clickables.map((c) => c.text);
    assert.ok(names.includes("Hidden from readers") && names.includes("Inside hidden"), names.join(", "));
    assert.ok(!names.includes("Inside inert"));

    // The audit: faint text in the off-screen slide and in the skipped section below the fold are both measured.
    const contrast = (await (await fresh()).evaluate(auditProbe, { viewport: "desktop", theme: "light", firstPass: true })).filter((f) => f.rule === "color/contrast");
    assert.equal(contrast.length, 1);
    assert.match(contrast[0].detail, /and 1 other like it/);
    await context.close();
  } finally {
    await browser.close();
    await s.close();
  }
});
