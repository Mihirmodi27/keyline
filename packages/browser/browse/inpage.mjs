/**
 * The helpers every piece of Keyline's page code shares, written once: what
 * the audit measures and what the smoke test sees, an element's box on the full-page shot, a selector for
 * it, its accessible name, and where a page is wider than its screen.
 *
 * They run in the page, so they're one function serialised as source,
 * `HELPERS`, which installs them as `window.__kl`. The runner adds it to every
 * page it opens (capture.mjs's withHelpers), the smoke test's page functions
 * install it first (smoke/page.mjs), and `keyline probe` puts it in front of
 * every probe it prints, so an agent's own browser names an element exactly
 * as the runner does: selectors match across runs, reports and decisions.
 */

/** Installs window.__kl. Runs in the page: no imports, no closures over this module. */
function keylineHelpers() {
  if (window.__kl) return;

  /** A selector for an element, short enough to read and stable enough to find it again. */
  const sel = (el) => {
    if (!(el instanceof Element)) return null;
    if (el.id && /^[A-Za-z][\w-]*$/.test(el.id)) return "#" + el.id;
    const parts = [];
    while (el && el.nodeType === 1 && parts.length < 5) {
      let part = el.localName;
      const testId = el.getAttribute("data-testid");
      if (testId) {
        parts.unshift(part + '[data-testid="' + testId + '"]');
        break;
      }
      const cls = [...el.classList].filter((c) => /^[A-Za-z][\w-]*$/.test(c) && c.length < 30).slice(0, 2);
      if (cls.length) part += "." + cls.join(".");
      const parent = el.parentElement;
      if (parent) {
        const same = [...parent.children].filter((c) => c.localName === el.localName);
        if (same.length > 1) part += ":nth-of-type(" + (same.indexOf(el) + 1) + ")";
      }
      parts.unshift(part);
      if (el.id) break;
      el = parent;
    }
    return parts.join(" > ");
  };

  /** Where an element sits on the full-page shot, in CSS pixels. */
  const box = (el) => {
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.left + window.scrollX), y: Math.round(r.top + window.scrollY), w: Math.round(r.width), h: Math.round(r.height) };
  };

  /*
   * Two tests of whether an element can be seen, one per job. They differ on
   * purpose: each is what its checks have always used, and the visibility
   * test (test/visibility.test.mjs) holds each to it.
   */

  /**
   * What the audit measures: text and boxes a reader is shown and a screen
   * reader reads. Bigger than a hairline, not hidden or transparent, not
   * clipped to nothing (the .sr-only pattern), and not inside aria-hidden,
   * hidden or inert. Off-page elements count (a carousel's later slides are
   * read), and so does a content-visibility:auto section the browser is
   * skipping, since its styles are still there to measure.
   */
  const measurable = (el) => {
    if (!(el instanceof Element)) return false;
    const r = el.getBoundingClientRect();
    if (r.width <= 2 || r.height <= 2) return false;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "none" || Number(cs.opacity) === 0) return false;
    if ((cs.clip && cs.clip !== "auto") || /inset\(50%\)/.test(cs.clipPath)) return false;
    if (el.closest("[aria-hidden='true'], [hidden], [inert]")) return false;
    return true;
  };

  /**
   * What the smoke test sees, as a person clicking through does: something on
   * the page now (not pushed off its left or right edge or above its top),
   * rendered, not faded out with an ancestor and not clipped to nothing.
   * aria-hidden doesn't hide anything from the eye, so a control or a spinner
   * inside it still counts; a 2px loading bar does too.
   */
  const shown = (el) => {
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
  };

  /**
   * An element's accessible name, near enough to what a screen reader
   * announces: aria-labelledby, aria-label, an image's alt, a field's label
   * (a button input's value), else its text, an image or SVG title inside
   * it, or its title.
   */
  const label = (el) => {
    const ids = el.getAttribute("aria-labelledby");
    if (ids) return ids.split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? "").join(" ").trim();
    if (el.getAttribute("aria-label")) return el.getAttribute("aria-label").trim();
    if (el.matches("img, area, input[type=image]")) return (el.getAttribute("alt") || el.getAttribute("title") || "").trim();
    if (el.matches("input, select, textarea")) {
      const forLabel = el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
      const wrap = el.closest("label");
      const t = (forLabel?.textContent || wrap?.textContent || "").trim();
      if (t) return t;
      if (["submit", "button", "reset"].includes(el.type)) return el.value?.trim() ?? "";
      return el.getAttribute("title")?.trim() ?? "";
    }
    const text = (el.innerText ?? el.textContent ?? "").trim();
    if (text) return text;
    const img = el.querySelector("img[alt]");
    if (img?.alt.trim()) return img.alt.trim();
    const svgTitle = el.querySelector("svg title");
    if (svgTitle?.textContent.trim()) return svgTitle.textContent.trim();
    return el.getAttribute("title")?.trim() ?? "";
  };

  /** Text on one line, at most 80 characters: how a report quotes it. */
  const clean = (s) => String(s || "").replace(/\s+/g, " ").trim().slice(0, 80);

  /** The accessible name as a report quotes it. */
  const name = (el) => clean(label(el));

  /**
   * Where the page is wider than its screen, or null when it fits: the
   * outermost elements past the right edge outside any scroller (`count`),
   * the one reaching furthest (`worst`), and `culprit`, it or its nearest
   * ancestor that's at least partly on screen, to outline.
   */
  const overflow = () => {
    const doc = document.documentElement;
    const vw = doc.clientWidth;
    if (doc.scrollWidth <= vw + 1) return null;
    let worst = null;
    let count = 0;
    for (const el of document.body.querySelectorAll("*")) {
      const r = el.getBoundingClientRect();
      if (r.right <= vw + 1 || r.width === 0) continue;
      let scrolled = false;
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        if (getComputedStyle(p).overflowX !== "visible") {
          scrolled = true;
          break;
        }
      }
      if (scrolled) continue;
      const pr = el.parentElement?.getBoundingClientRect();
      if (pr && pr.right > vw + 1 && el.parentElement !== document.body) continue;
      count++;
      if (!worst || r.right > worst.r.right) worst = { el, r };
    }
    let culprit = worst?.el ?? null;
    while (culprit && culprit.parentElement && culprit.parentElement !== document.body && culprit.getBoundingClientRect().left >= vw) culprit = culprit.parentElement;
    return { scrollWidth: doc.scrollWidth, width: vw, count, worst: worst?.el ?? null, offscreen: Boolean(worst && worst.r.left >= vw), culprit };
  };

  const abs = (href) => {
    try {
      return new URL(href, location.href).href;
    } catch {
      return null;
    }
  };
  const noHash = (u) => (u ? u.replace(/#.*$/, "") : u);

  /** Text a reader can see on the page, as a set of words: what "the same content" is compared by. */
  const words = () => {
    const root = document.querySelector("main, [role=main]") || document.body;
    const text = (root?.innerText || "").toLowerCase();
    return [...new Set(text.match(/[\p{L}\p{N}]{2,}/gu) || [])].slice(0, 1500);
  };

  const OVERLAY = 'dialog[open], [role="dialog"], [role="alertdialog"], [aria-modal="true"], [role="menu"], [role="listbox"], [popover]:popover-open';
  /** Menus, dialogs and popovers open on the page now. */
  const overlays = () => {
    let list = [];
    try {
      list = [...document.querySelectorAll(OVERLAY)];
    } catch {
      list = [...document.querySelectorAll(OVERLAY.replace(", [popover]:popover-open", ""))];
    }
    return list.filter(shown);
  };

  window.__kl = { sel, box, measurable, shown, label, name, clean, overflow, abs, noHash, words, overlays };
  // The names the first helpers went by, for page code written against them.
  window.__keylineSelector = function (el) {
    return sel(el);
  };
  window.__keylineBox = function (el) {
    return box(el);
  };
}

/** The helpers as one statement of page source, to install before any page code runs. */
export const HELPERS = `(${keylineHelpers.toString()})();`;
