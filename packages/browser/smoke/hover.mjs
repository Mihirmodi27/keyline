/**
 * The hover pass, at desktop width in the light theme: move the pointer onto
 * what a person hovers and see whether anything else moves, or whether the
 * current item in a navigation gives up its mark to the item under the pointer.
 *
 *   layout/hover-shift            motion.hover-keeps-layout: hovering an item
 *                                 changes its size, its text's place, or a
 *                                 sibling's place or size, by more than 1px.
 *                                 Read from offset* (layout, not transforms),
 *                                 so a lift or a scale doesn't count.
 *   color/current-follows-pointer color.one-current-item: hovering another
 *                                 item in a nav takes the current item's mark.
 *
 * Each page is checked once per rule, at most `PER_PAGE` items, and the whole
 * run at most `PER_RUN` hovers, shared through `budget` (made by smoke()); an
 * item or nav already hovered on another page (the same selector and words) is
 * not hovered again. Every reading is taken at rest, hovered, and at rest
 * again: what doesn't come back when the pointer leaves is the page moving on
 * its own, not the hover, and is left out.
 */
import { FIX, add, at } from "../browse/findings.mjs";
import { open, openStep } from "./util.mjs";

export const PER_PAGE = 12;
export const PER_RUN = 40;

/** The budget smoke() shares between pages: hovers left in the run, and what's been hovered. */
export const hoverBudget = (left = PER_RUN) => ({ left, seen: new Set() });

/* ── In the page (serialised: nothing here may close over the module) ───── */

/** Pick what to hover, mark it, and find each nav with a current item. */
function pickFn({ cap }) {
  const kl = window.__kl;
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const text = (el) => kl.clean(el.getAttribute("aria-label") || el.innerText || el.textContent || "").slice(0, 60);
  const ok = (el) => el instanceof HTMLElement && kl.shown(el) && !el.matches(":disabled") && !el.closest("[inert]");
  const NAV = "nav, [role=navigation]";
  const ITEMS = "a[href], button, [role=tab], [role=menuitem], [role=link]";
  const navs = [...document.querySelectorAll(NAV)].filter((n) => kl.shown(n) && !n.querySelector(NAV));

  const kinds = {
    nav: navs.flatMap((n) => [...n.querySelectorAll(ITEMS)]).filter(ok),
    row: [...document.querySelectorAll("tbody")].flatMap((tb) => [...tb.children].filter((r) => r.localName === "tr" && ok(r)).slice(0, 3)),
    item: [...document.querySelectorAll("li")].filter((li) => !li.closest(NAV) && li.querySelector("a[href]") && ok(li)),
    card: [],
  };
  const painted = (cs) => {
    const alpha = (c) => {
      const m = c.match(/rgba?\(([^)]+)\)/);
      if (!m) return c !== "transparent" ? 1 : 0;
      const parts = m[1].split(/[ ,/]+/).filter(Boolean);
      return parts.length > 3 ? Number(parts[3]) : 1;
    };
    if (alpha(cs.backgroundColor) > 0 || cs.backgroundImage !== "none") return true;
    return ["Top", "Right", "Bottom", "Left"].some((s) => parseFloat(cs[`border${s}Width`]) > 0 && cs[`border${s}Style`] !== "none" && alpha(cs[`border${s}Color`]) > 0);
  };
  for (const el of document.querySelectorAll("body *")) {
    if (kinds.card.length >= cap * 2) break;
    if (!(el instanceof HTMLElement) || el.closest(NAV) || el.matches("tr, li, html, body, main")) continue;
    const cs = getComputedStyle(el);
    if (cs.cursor !== "pointer") continue;
    // cursor is inherited: only the outermost element that asks for the pointer.
    if (el.parentElement && getComputedStyle(el.parentElement).cursor === "pointer") continue;
    const r = el.getBoundingClientRect();
    if (r.width <= 120 || r.height <= 60 || r.height > vh * 1.5 || r.width * r.height > vw * vh * 0.6) continue;
    if (!painted(cs) || !ok(el)) continue;
    kinds.card.push(el);
  }

  // A few of each kind, in turn, until the cap: rows share one rule, so a few say it for all.
  const picked = [];
  const queues = Object.entries(kinds).map(([kind, list]) => ({ kind, list: [...list] }));
  while (picked.length < cap && queues.some((q) => q.list.length)) {
    for (const q of queues) {
      if (picked.length >= cap) break;
      while (q.list.length) {
        const el = q.list.shift();
        if (picked.some((p) => p.el.contains(el) || el.contains(p.el))) continue;
        picked.push({ kind: q.kind, el });
        break;
      }
    }
  }
  const items = picked.map(({ kind, el }, i) => {
    el.setAttribute("data-kl-hover", String(i));
    // A list item is hovered where its link is; the item is what's measured.
    const target = kind === "item" ? el.querySelector("a[href]") : el;
    target.setAttribute("data-kl-hover-at", String(i));
    return { i, kind, tag: el.localName, sel: kl.sel(el), text: text(el), box: kl.box(el) };
  });

  // Navs with a current item, and the item next to it to hover.
  const CURRENT = /\b(active|current|selected)\b/;
  const isCurrent = (el) => ["page", "true", "location"].includes(el.getAttribute("aria-current")) || CURRENT.test(el.getAttribute("class") || "");
  const groups = [];
  navs.forEach((nav) => {
    const list = [...nav.querySelectorAll(ITEMS)].filter(ok);
    const ci = list.findIndex((el) => isCurrent(el) || (el.parentElement?.localName === "li" && isCurrent(el.parentElement)));
    if (ci < 0 || list.length < 2) return;
    const cur = list[ci];
    const other = list[ci + 1] ?? list[ci - 1];
    // The element that bears the mark: the item, or the list item around it.
    const bearer = isCurrent(cur) ? cur : cur.parentElement;
    const g = groups.length;
    cur.setAttribute("data-kl-current", String(g));
    other.setAttribute("data-kl-other", String(g));
    groups.push({ g, sel: kl.sel(nav), current: { sel: kl.sel(cur), text: text(cur), box: kl.box(cur), bearerIsItem: bearer === cur }, other: { sel: kl.sel(other), text: text(other) } });
  });
  return { items, groups };
}

/** Wait for what the last pointer move started to finish: transitions and finite animations, at least `min` ms, at most `max`. */
async function settleFn({ min = 250, max = 900 } = {}) {
  const t0 = performance.now();
  await new Promise((r) => setTimeout(r, 50));
  const running = document.getAnimations().filter((a) => {
    const t = a.effect?.getComputedTiming?.();
    return a.playState === "running" && t && Number.isFinite(t.endTime) && t.endTime < 5000;
  });
  await Promise.race([Promise.all(running.map((a) => a.finished.catch(() => {}))), new Promise((r) => setTimeout(r, max))]);
  const left = min - (performance.now() - t0);
  if (left > 0) await new Promise((r) => setTimeout(r, left));
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
}

/** A point in the viewport over nothing that reacts to the pointer. */
function parkFn() {
  const vw = document.documentElement.clientWidth;
  const vh = document.documentElement.clientHeight;
  const busy = "a, button, input, select, textarea, label, summary, [role], [tabindex], tr, li, nav, [data-kl-hover]";
  const points = [[vw - 3, vh - 3], [3, vh - 3], [vw - 3, 3]];
  for (let y = 0.1; y < 1; y += 0.2) for (let x = 0.05; x < 1; x += 0.15) points.push([Math.round(vw * x), Math.round(vh * y)]);
  for (const [x, y] of points) {
    const el = document.elementFromPoint(x, y);
    if (!el || el.closest(busy)) continue;
    let pointer = false;
    for (let n = el; n && n !== document.documentElement; n = n.parentElement) if (getComputedStyle(n).cursor === "pointer") pointer = true;
    if (!pointer) return { x, y };
  }
  return { x: vw - 3, y: vh - 3 };
}

/** Where to put the pointer on an element: its centre, if that's in the viewport. */
function aimFn({ attr }) {
  const el = document.querySelector(`[${attr}]`);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  const x = Math.round(r.left + r.width / 2);
  const y = Math.round(r.top + r.height / 2);
  if (x < 0 || y < 0 || x > document.documentElement.clientWidth || y > document.documentElement.clientHeight) return null;
  return { x, y };
}

/**
 * Item `i`'s layout, from offset* (transforms don't count): its own size,
 * where each element holding its text sits inside it, and where its
 * siblings sit. The first reading marks the siblings and text holders, so
 * later readings measure the same elements.
 */
function measureFn({ i, first }) {
  const kl = window.__kl;
  const el = document.querySelector(`[data-kl-hover="${i}"]`);
  if (!el) return null;
  const off = (e) => {
    let x = 0;
    let y = 0;
    // offset* starts inside the offsetParent's border, so add each border crossed: then a
    // transform that makes the item its text's offsetParent on hover changes nothing.
    for (let n = e; n; n = n.offsetParent) {
      x += n.offsetLeft + (n === e ? 0 : n.clientLeft);
      y += n.offsetTop + (n === e ? 0 : n.clientTop);
    }
    return { x, y };
  };
  const inFlow = (e) => {
    const cs = getComputedStyle(e);
    return cs.display !== "none" && cs.position !== "absolute" && cs.position !== "fixed" && e.offsetParent !== null;
  };
  const words = (e) => kl.clean(e.innerText || e.textContent || "").slice(0, 40);
  if (first) {
    let slot = el;
    for (let k = 0; k < 3 && slot.parentElement && slot.parentElement !== document.body && slot.parentElement.children.length === 1; k++) slot = slot.parentElement;
    const sibs = [
      ["the item before it", slot.previousElementSibling],
      ["the item after it", slot.nextElementSibling],
      ["what follows its group", slot.parentElement !== document.body ? slot.parentElement?.nextElementSibling : null],
    ];
    sibs.forEach(([role, s], k) => {
      if (!(s instanceof HTMLElement)) return;
      s.setAttribute("data-kl-sib", `${i}-${k}`);
      s.setAttribute("data-kl-sib-role", role);
    });
    const holders = [el, ...el.querySelectorAll("*")].filter((e) => e instanceof HTMLElement && [...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim())).slice(0, 12);
    holders.forEach((e, k) => e.setAttribute("data-kl-txt", `${i}-${k}`));
  }
  const origin = off(el);
  const sibs = [...document.querySelectorAll(`[data-kl-sib^="${i}-"]`)].map((s) => ({
    key: s.getAttribute("data-kl-sib"),
    role: s.getAttribute("data-kl-sib-role"),
    words: words(s),
    flow: inFlow(s) && kl.shown(s),
    ...off(s),
    w: s.offsetWidth,
    h: s.offsetHeight,
  }));
  const texts = [...document.querySelectorAll(`[data-kl-txt^="${i}-"]`)].map((t) => {
    const p = off(t);
    return { key: t.getAttribute("data-kl-txt"), words: words(t), flow: t.offsetParent !== null && t.offsetWidth > 0, x: p.x - origin.x, y: p.y - origin.y, w: t.offsetWidth, h: t.offsetHeight };
  });
  const hoverAt = document.querySelector(`[data-kl-hover-at="${i}"]`) || el;
  return { hovered: el.matches(":hover") && hoverAt.matches(":hover"), w: el.offsetWidth, h: el.offsetHeight, sibs, texts };
}

/**
 * Nav group `g`'s current item: whether it's still current, and the
 * properties a mark is drawn with, on it (or the list item that bears its
 * mark) and on the item beside it, for comparison.
 */
function markFn({ g }) {
  const cur = document.querySelector(`[data-kl-current="${g}"]`);
  const other = document.querySelector(`[data-kl-other="${g}"]`);
  if (!cur || !other) return null;
  const CURRENT = /\b(active|current|selected)\b/;
  const isCurrent = (el) => !!el && (["page", "true", "location"].includes(el.getAttribute("aria-current")) || CURRENT.test(el.getAttribute("class") || ""));
  const bearerOf = (el) => (isCurrent(el) || el.parentElement?.localName !== "li" ? el : el.parentElement);
  const props = (el) => {
    const out = {};
    const read = (cs, prefix) => {
      out[`${prefix}background-color`] = cs.backgroundColor;
      out[`${prefix}box-shadow`] = cs.boxShadow;
      const bordered = ["Top", "Right", "Bottom", "Left"].some((s) => parseFloat(cs[`border${s}Width`]) > 0 && cs[`border${s}Style`] !== "none");
      out[`${prefix}border-color`] = bordered ? cs.borderColor : "none";
      out[`${prefix}text-decoration`] = cs.textDecorationLine;
    };
    const cs = getComputedStyle(el);
    read(cs, "");
    out["font-weight"] = cs.fontWeight;
    for (const pseudo of ["::before", "::after"]) {
      const ps = getComputedStyle(el, pseudo);
      const drawn = ps.content && ps.content !== "none" && ps.content !== "normal" && ps.display !== "none";
      out[`${pseudo} marker`] = drawn ? "drawn" : "none";
      if (drawn) {
        read(ps, `${pseudo} `);
        out[`${pseudo} opacity`] = ps.opacity;
        out[`${pseudo} transform`] = ps.transform;
      }
    }
    return out;
  };
  const both = (el) => {
    const b = bearerOf(el);
    const p = props(el);
    if (b !== el) for (const [k, v] of Object.entries(props(b))) p[`list item ${k}`] = v;
    return p;
  };
  return {
    current: isCurrent(cur) || isCurrent(cur.parentElement?.localName === "li" ? cur.parentElement : null),
    otherCurrent: isCurrent(other) || isCurrent(other.parentElement?.localName === "li" ? other.parentElement : null),
    otherHovered: other.matches(":hover"),
    scrollY: window.scrollY,
    cur: both(cur),
    other: both(other),
  };
}

/* ── Comparing readings ─────────────────────────────────────────────────── */

const MOVE = 1;

/** What moved between two readings of an item, each with its size in px, largest first. */
export function layoutChanges(a, b) {
  const out = [];
  const dir = (d, pos, neg) => `${Math.abs(d)}px ${d > 0 ? pos : neg}`;
  const box = (x, y, what) => {
    if (!x || !y || !x.flow || !y.flow) return;
    const dx = y.x - x.x;
    const dy = y.y - x.y;
    const dw = y.w - x.w;
    const dh = y.h - x.h;
    const parts = [];
    if (Math.abs(dy) > MOVE) parts.push(`moved ${dir(dy, "down", "up")}`);
    if (Math.abs(dx) > MOVE) parts.push(`moved ${dir(dx, "right", "left")}`);
    const size = [Math.abs(dw) > MOVE && dir(dw, "wider", "narrower"), Math.abs(dh) > MOVE && dir(dh, "taller", "shorter")].filter(Boolean);
    if (size.length) parts.push(`became ${size.join(" and ")}`);
    if (parts.length) out.push({ size: Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dw), Math.abs(dh)), what: `${what} ${parts.join(" and ")}` });
  };
  box({ flow: true, x: 0, y: 0, w: a.w, h: a.h }, { flow: true, x: 0, y: 0, w: b.w, h: b.h }, "the item itself");
  const textIn = new Map(b.texts.map((t) => [t.key, t]));
  for (const t of a.texts) box(t, textIn.get(t.key), t.words ? `its text “${t.words}”` : "its text");
  const sibIn = new Map(b.sibs.map((s) => [s.key, s]));
  for (const s of a.sibs) box(s, sibIn.get(s.key), `${s.role}${s.words ? ` (“${s.words}”)` : ""}`);
  return out.sort((x, y) => y.size - x.size);
}

/** The properties that mark the current item at rest (where it differs from the item beside it) and changed under the hover. */
export function markChanges(rest, hovered) {
  const out = [];
  for (const [k, v] of Object.entries(rest.cur)) {
    if (rest.other[k] === v) continue; // not part of the mark
    if (hovered.cur[k] !== v) out.push(`${k} ${v} → ${hovered.cur[k] ?? "gone"}`);
  }
  return out;
}

/* ── The pass ───────────────────────────────────────────────────────────── */

export async function checkHover({ run, context, base, route, log, find, budget }) {
  const { page, error } = await open(context, { base, route });
  try {
    if (error) return;
    const picked = await page.evaluate(pickFn, { cap: PER_PAGE }).catch(() => null);
    if (!picked) return;
    const settle = () => page.evaluate(settleFn, {}).catch(() => {});
    const park = async () => {
      const p = await page.evaluate(parkFn).catch(() => null);
      if (p) await page.mouse.move(p.x, p.y);
      await settle();
    };
    const take = (key) => {
      if (budget.left <= 0 || budget.seen.has(key)) return false;
      budget.seen.add(key);
      budget.left--;
      return true;
    };
    // What was measured: the pointer landed on it, and it read the same at rest before and after.
    let measured = 0;
    const landed = () => (run.stats.hovered = (run.stats.hovered ?? 0) + 1);

    // The current item first, before anything scrolls: a scrollspy moves it.
    const follows = [];
    for (const g of picked.groups) {
      if (!take(`current|${g.sel}|${g.current.text}`)) continue;
      await park();
      const rest = await page.evaluate(markFn, { g: g.g }).catch(() => null);
      const aim = await page.evaluate(aimFn, { attr: `data-kl-other="${g.g}"` }).catch(() => null);
      if (!rest?.current || !aim) continue;
      await page.mouse.move(aim.x, aim.y);
      await settle();
      const hovered = await page.evaluate(markFn, { g: g.g }).catch(() => null);
      await park();
      const again = await page.evaluate(markFn, { g: g.g }).catch(() => null);
      if (!hovered?.otherHovered || !again || hovered.scrollY !== rest.scrollY) continue;
      // Noise: the mark didn't come back when the pointer left.
      if (markChanges(rest, again).length || !again.current) continue;
      landed();
      measured++;
      let changed = markChanges(rest, hovered);
      if (!hovered.current) {
        // The mark moved: to the hovered item is the pointer taking it; anywhere else is something else (a scrollspy).
        if (!hovered.otherCurrent) continue;
        changed = [`the current marker moved to “${g.other.text}”`, ...changed];
      }
      if (changed.length) follows.push({ g, changed });
    }
    if (follows.length) {
      const { g, changed } = follows[0];
      add(run, {
        ...at(route, { box: g.current.box, selector: g.current.sel, source: find?.({ sel: g.current.sel, text: g.current.text }) }),
        rule: "color/current-follows-pointer",
        law: "color.one-current-item",
        severity: "info",
        title: `The current item${g.current.text ? ` “${g.current.text}”` : ""} loses its mark when another item is hovered`,
        evidence: `hovering “${g.other.text}”: ${changed.slice(0, 3).join("; ")}${follows.length > 1 ? `; the same in ${follows.length - 1} more nav${follows.length > 2 ? "s" : ""}` : ""}`,
        detail: "The current item says where the reader is, so its mark stays put while the pointer moves. Hover marks the hovered item with its own wash, and never takes or dims the current item's mark.",
        fix: FIX.color,
        steps: [openStep(route), `Hover “${g.other.text}” in ${g.sel}`, `“${g.current.text}”, the current item, loses its mark`],
      });
    }

    // Then each item: at rest, hovered, at rest again.
    const shifts = [];
    for (const item of picked.items) {
      if (!take(`item|${item.sel}|${item.text}`)) continue;
      await page.locator(`[data-kl-hover-at="${item.i}"]`).first().scrollIntoViewIfNeeded({ timeout: 1500 }).catch(() => {});
      await park();
      const rest = await page.evaluate(measureFn, { i: item.i, first: true }).catch(() => null);
      const aim = await page.evaluate(aimFn, { attr: `data-kl-hover-at="${item.i}"` }).catch(() => null);
      if (!rest || !aim) continue;
      await page.mouse.move(aim.x, aim.y);
      await settle();
      const hovered = await page.evaluate(measureFn, { i: item.i }).catch(() => null);
      await park();
      const again = await page.evaluate(measureFn, { i: item.i }).catch(() => null);
      // Covered by something else (a sticky header), or the page moves on its own.
      if (!hovered?.hovered || !again || layoutChanges(rest, again).length) continue;
      landed();
      measured++;
      const moved = layoutChanges(rest, hovered);
      if (moved.length) shifts.push({ item, moved });
    }
    log(`  hover  ${route}  ${measured} measured of ${picked.items.length} items and ${picked.groups.length} navs with a current item; ${shifts.length} shift, ${follows.length} follow`);
    if (!shifts.length) return;
    const { item, moved } = shifts.sort((a, b) => b.moved[0].size - a.moved[0].size)[0];
    const name = item.text ? `“${item.text}”` : item.sel;
    const what = { nav: "the nav item", row: "the table row", item: "the list item", card: "the card" }[item.kind];
    add(run, {
      ...at(route, { box: item.box, selector: item.sel, source: find?.({ sel: item.sel, text: item.text }) }),
      rule: "layout/hover-shift",
      law: "motion.hover-keeps-layout",
      severity: "info",
      title: `Hovering ${what} ${name} moves the layout`,
      evidence: `on hover, ${moved.slice(0, 3).map((m) => m.what).join("; ")}${shifts.length > 1 ? `; ${shifts.length - 1} more item${shifts.length > 2 ? "s" : ""} on the page shift too` : ""}`,
      detail: "Hover changes size, weight, padding, border width or content, so what's under and beside the pointer moves and the pointer ends up over something else. Keep the box the same on hover: an edge that appears on hover is there at rest, transparent; weight doesn't change; a lift is a transform.",
      fix: FIX.motion,
      steps: [openStep(route), `Hover ${what} ${name}`, `${moved[0].what[0].toUpperCase()}${moved[0].what.slice(1)}`],
    });
  } finally {
    await page.close().catch(() => {});
  }
}
