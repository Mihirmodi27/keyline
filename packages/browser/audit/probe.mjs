/**
 * The audit's measurements inside a rendered page. `auditProbe` is passed to
 * Playwright's `page.evaluate`, so it must be self-contained: no imports, no
 * closures over this module. It relies on the page helpers the runner installs
 * on every page (`window.__kl`, browse/inpage.mjs), which `keyline probe audit`
 * prints in front of it.
 *
 * It returns raw findings — rule, severity, title, detail, evidence, selector,
 * box, law — and audit.mjs adds the page, viewport, theme and shot. Which
 * checks run depends on the pass: contrast in every theme, target size and
 * overflow at phone width, structure, type, copy and slop once per page.
 *
 * `floor` is the readable floor in px, from the preset that judges the page
 * (audit.mjs's typeFloor): 12 when none is given.
 *
 * Everything here is a measurement a machine can make. Judgement (hierarchy,
 * grouping, whether a box should exist, whether the copy sounds like the
 * product) is the agent's, from the screenshots, written into the same report.
 */
export function auditProbe({ viewport, theme, firstPass, floor = 12, limit = 12 }) {
  const out = [];
  const { sel, box, measurable: visible, label: accessibleName, overflow } = window.__kl;
  const push = (f) => out.push(f);
  // The layout width: a phone browser widens innerWidth to fit content that overflows, which would hide the overflow.
  const vw = document.documentElement.clientWidth || window.innerWidth;
  // What the theme actually changed: a page with no dark theme renders the same colours in both passes.
  const bodyCs = getComputedStyle(document.body);
  const meta = { meta: true, signature: `${getComputedStyle(document.documentElement).backgroundColor}|${bodyCs.backgroundColor}|${bodyCs.color}` };
  out.push(meta);

  /* ── Colour, through a canvas so every CSS colour syntax lands in sRGB ── */
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const rgbaCache = new Map();
  const rgba = (str) => {
    if (rgbaCache.has(str)) return rgbaCache.get(str);
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = "#000";
    ctx.fillStyle = str;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    const v = str === "transparent" || /rgba?\([^)]*,\s*0\)$/.test(str) ? [0, 0, 0, 0] : [r, g, b, a / 255];
    rgbaCache.set(str, v);
    return v;
  };
  const over = (top, bottom) => {
    const a = top[3] + bottom[3] * (1 - top[3]);
    if (a === 0) return [0, 0, 0, 0];
    return [0, 1, 2].map((i) => (top[i] * top[3] + bottom[i] * bottom[3] * (1 - top[3])) / a).concat(a);
  };
  const lum = ([r, g, b]) => {
    const c = (v) => {
      v /= 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b);
  };
  const ratio = (a, b) => {
    const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (l1 + 0.05) / (l2 + 0.05);
  };
  const hex = ([r, g, b]) => "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");

  /** The opaque colour behind an element, or null when an image or gradient is in the way. */
  const background = (el) => {
    let layers = [];
    for (let n = el; n; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.backgroundImage && cs.backgroundImage !== "none") return null;
      const c = rgba(cs.backgroundColor);
      if (c[3] > 0) layers.push(c);
      if (c[3] >= 1) break;
    }
    let base = rgba(getComputedStyle(document.documentElement).backgroundColor);
    if (base[3] < 1) base = over(base, theme === "dark" ? [0, 0, 0, 1] : [255, 255, 255, 1]);
    for (const c of layers.reverse()) base = over(c, base);
    return base;
  };

  /* ── Contrast: every rendered run of text, grouped so one bad style is one finding.
        Measured at desktop width in each theme; the phone pass would only repeat it. ── */
  const groups = new Map();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: (t) => (t.textContent.trim().length > 1 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
  });
  const textEls = new Set();
  for (let t = walker.nextNode(); t; t = walker.nextNode()) {
    const el = t.parentElement;
    // Text inside a picture (role="img", an SVG) is part of an illustration, not text to read: its alt is what's read.
    if (el && !textEls.has(el) && !["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE"].includes(el.tagName) && !el.closest('[role="img"], svg') && visible(el)) textEls.add(el);
  }
  for (const el of viewport === "desktop" ? textEls : []) {
    const cs = getComputedStyle(el);
    let fg = rgba(cs.color);
    let opacity = 1;
    let blended = false;
    for (let n = el; n; n = n.parentElement) {
      const ns = getComputedStyle(n);
      opacity *= Number(ns.opacity);
      if (ns.mixBlendMode !== "normal") blended = true;
    }
    // Blended text (mix-blend-mode: difference over a photo, say) shows a colour no stylesheet names; the agent judges it from the shot.
    if (blended) continue;
    fg = [fg[0], fg[1], fg[2], fg[3] * opacity];
    // Transparent text is a layout or effect layer (a measuring copy, a crossfade's hidden face), not something read.
    if (fg[3] < 0.15) continue;
    const bg = background(el);
    if (!bg) continue;
    const solid = over(fg, bg);
    const r = ratio(solid, bg);
    const size = parseFloat(cs.fontSize);
    const weight = Number(cs.fontWeight) || 400;
    const large = size >= 24 || (size >= 18.66 && weight >= 700);
    const floor = large ? 3 : 4.5;
    if (r >= floor) continue;
    const key = `${hex(solid)}|${hex(bg)}|${Math.round(size)}`;
    const g = groups.get(key) ?? { el, r, floor, fg: hex(solid), bg: hex(bg), size, count: 0, sample: el.textContent.trim().slice(0, 40) };
    g.count++;
    // Point at an instance that's on the page, not one scrolled away inside a carousel.
    const onPage = (n) => {
      const b = n.getBoundingClientRect();
      return b.left >= 0 && b.right <= vw;
    };
    if (!onPage(g.el) && onPage(el)) {
      g.el = el;
      g.sample = el.textContent.trim().slice(0, 40);
    }
    groups.set(key, g);
  }
  [...groups.values()]
    .sort((a, b) => a.r - b.r)
    .slice(0, limit)
    .forEach((g) =>
      // Text under its contrast floor is always an error, whatever the ratio: `color.contrast-holds-on-the-worst-ground`.
      push({
        rule: "color/contrast",
        law: "color.contrast-holds-on-the-worst-ground",
        severity: "error",
        title: g.r < 3 ? "Text too faint to read" : "Text below its contrast floor",
        detail: `"${g.sample}" and ${g.count - 1 || "no"} other${g.count === 2 ? "" : "s"} like it: ${g.fg} on ${g.bg} at ${Math.round(g.size)}px.`,
        evidence: `${g.r.toFixed(2)}:1, needs ${g.floor}:1`,
        selector: sel(g.el),
        box: box(g.el),
      }),
    );

  /* ── Interactive elements: names, targets, labels ── */
  const INTERACTIVE = "a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=link], [role=tab], [role=menuitem], [role=checkbox], [role=switch], [tabindex]:not([tabindex='-1'])";
  const interactive = [...document.querySelectorAll(INTERACTIVE)].filter((el) => visible(el) && !el.closest('[role="img"]'));
  // Words that are never names, so a label capitalising them is Title Case, not a product name ("Claude Code").
  const COMMON = new Set("a an and the to for of with in on up out now all more new your my our account changes details settings started free demo plan order cart started contact us here view get save add create delete edit remove cancel submit continue next back sign log try start book read learn download upload send open close show hide manage see join buy".split(" "));

  // A run of capitalised words the page also prints outside its buttons ("New Mexico") is a name, not Title Case.
  const pageText = firstPass ? document.body.innerText : "";
  const properName = (label) => {
    const words = label.split(" ");
    for (let i = 1; i < words.length; i++) {
      const tail = words.slice(i).join(" ");
      if (words.slice(i).every((w) => /^[A-Z]/.test(w)) && new RegExp(`[a-z,;:] ${tail.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(pageText)) return true;
    }
    return false;
  };

  if (firstPass) {
    let unnamed = 0;
    let placeholderOnly = 0;
    for (const el of interactive) {
      const name = accessibleName(el);
      if (!name) {
        if (el.matches("input, textarea") && el.placeholder) {
          if (placeholderOnly++ < limit)
            push({ rule: "copy/placeholder-label", law: "patterns.input-is-forgiving", severity: "warning", title: "A field labelled only by its placeholder", detail: `"${el.placeholder}" vanishes as soon as someone types, and screen readers may not announce it. Give the field a visible label.`, selector: sel(el), box: box(el) });
          continue;
        }
        if (unnamed++ < limit)
          push({ rule: "a11y/name", law: "patterns.labels-name-the-action", severity: "error", title: "A control with no name", detail: "A screen reader announces it as just its role. Give it visible text, or an aria-label naming what it does.", evidence: `<${el.tagName.toLowerCase()}${el.getAttribute("role") ? ` role="${el.getAttribute("role")}"` : ""}>`, selector: sel(el), box: box(el) });
        continue;
      }
      const label = name.replace(/\s+/g, " ");
      const opensMenu = el.matches("[aria-haspopup], [aria-expanded]");
      if (/^(click here|here|learn more|read more|more|submit|ok|go|link)$/i.test(label) && !(opensMenu && /^more$/i.test(label))) {
        push({ rule: "copy/vague-label", law: "patterns.labels-name-the-action", severity: "warning", title: `"${label}" doesn't say what happens`, detail: "Name the action or the destination: Save changes, View pricing, Read the case study.", selector: sel(el), box: box(el) });
      } else if (el.matches("button, [role=button], input[type=submit]") && /^([A-Z][a-z']+)( [A-Z][a-z']+){1,4}$/.test(label) && label.split(" ").slice(1).some((w) => COMMON.has(w.toLowerCase())) && !properName(label)) {
        push({ rule: "copy/title-case", law: "patterns.labels-name-the-action", severity: "info", title: `"${label}" is in Title Case`, detail: "Labels read faster in sentence case: only the first word and names capitalised.", selector: sel(el), box: box(el) });
      }
    }
    if (unnamed > limit) push({ rule: "a11y/name", law: "patterns.labels-name-the-action", severity: "error", title: `${unnamed - limit} more controls with no name`, evidence: `${unnamed} in all` });

    const imgs = [...document.querySelectorAll("img")].filter((i) => visible(i) && !i.hasAttribute("alt"));
    imgs.slice(0, limit).forEach((i) => push({ rule: "a11y/img-alt", law: "patterns.form-keeps-its-promise", severity: "error", title: "An image with no alt text", detail: "Say what it's for (\"Sign-ups doubled in March\"), or alt=\"\" if it's decoration.", evidence: (i.currentSrc || i.src).split("/").pop()?.slice(0, 60), selector: sel(i), box: box(i) }));

    if (!document.documentElement.lang) push({ rule: "a11y/lang", severity: "warning", title: "The page doesn't declare its language", detail: "Add lang to <html> so screen readers pronounce it and browsers offer translation correctly." });
    if (!document.querySelector("main, [role=main]")) push({ rule: "a11y/landmarks", law: "layout.structure-decided-with-layout", severity: "warning", title: "No main landmark", detail: "Wrap the page's content in <main>, so keyboard and screen-reader users can jump straight to it." });
    // A heading hidden visually but kept for assistive technology (an sr-only h1 under a header-bar title) still names the page.
    const inTree = (el) => !el.closest("[aria-hidden=true], [hidden], [inert]") && getComputedStyle(el).display !== "none" && getComputedStyle(el).visibility !== "hidden" && el.textContent.trim();
    const h1s = [...document.querySelectorAll("h1")].filter(inTree);
    if (!h1s.length) push({ rule: "a11y/headings", law: "layout.structure-decided-with-layout", severity: "warning", title: "No top-level heading", detail: "The page has no h1, visible or kept for screen readers; screen-reader users navigate by headings and start from it." });
    if (h1s.length > 1) push({ rule: "a11y/headings", law: "layout.structure-decided-with-layout", severity: "info", title: `${h1s.length} top-level headings`, detail: "One h1 names the page; the rest are h2 and below.", selector: sel(h1s[1]), box: box(h1s[1]) });
    let prev = 0;
    for (const h of [...document.querySelectorAll("h1, h2, h3, h4, h5, h6")].filter(visible)) {
      const level = Number(h.tagName[1]);
      if (prev && level > prev + 1) {
        push({ rule: "a11y/headings", law: "layout.structure-decided-with-layout", severity: "info", title: `Heading jumps from h${prev} to h${level}`, detail: `"${h.textContent.trim().slice(0, 50)}" skips a level, so the outline a screen reader builds has a hole.`, selector: sel(h), box: box(h) });
        break;
      }
      prev = level;
    }
  }

  if (viewport === "phone" && theme === "light") {
    const rects = interactive.map((el) => el.getBoundingClientRect());
    const centre = (r) => [r.left + r.width / 2, r.top + r.height / 2];
    const small = new Map();
    interactive.forEach((el, i) => {
      const r = rects[i];
      if (r.width >= 24 && r.height >= 24) return;
      const cs = getComputedStyle(el);
      // A link inside running text is exempt (WCAG 2.5.8): its size is the text's.
      if (cs.display === "inline" && el.parentElement && el.parentElement.textContent.trim().length > el.textContent.trim().length + 20) return;
      // So is a small target with room around it: no other target's centre within 24px of its own.
      const [cx, cy] = centre(r);
      const crowded = rects.some((o, j) => {
        if (j === i) return false;
        const [ox, oy] = centre(o);
        return Math.abs(ox - cx) < 24 && Math.abs(oy - cy) < 24;
      });
      if (!crowded) return;
      const key = `${Math.round(r.width)}x${Math.round(r.height)}|${el.parentElement?.tagName}.${el.parentElement?.className}`;
      const g = small.get(key) ?? { el, r, n: 0 };
      g.n++;
      small.set(key, g);
    });
    [...small.values()].slice(0, limit).forEach((g) =>
      push({ rule: "a11y/target-size", law: "layout.targets-fit-the-pointer", severity: "warning", title: g.n > 1 ? `${g.n} tap targets too small and too close together` : "A tap target too small and too close to its neighbours", detail: "Under 24×24px on a phone, with another target within reach of a thumb. Pad the hit area (padding or a pseudo-element) without changing the look.", evidence: `${Math.round(g.r.width)}×${Math.round(g.r.height)}px`, selector: sel(g.el), box: box(g.el) }),
    );

    const meta = document.querySelector('meta[name="viewport"]')?.content ?? "";
    if (!/width\s*=\s*device-width/.test(meta))
      push({ rule: "layout/viewport-meta", law: "layout.regions-respond-to-their-own-space", severity: "error", title: "The page isn't set up for phones", detail: "Without <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">, phones render it at desktop width and shrink it to fit, so every size on it is too small to read.", evidence: meta ? `content="${meta}"` : "no viewport meta tag" });

    const o = overflow();
    if (o) {
      const c = o.culprit;
      push({ rule: "layout/horizontal-overflow", law: "layout.regions-respond-to-their-own-space", severity: "error", title: "The page scrolls sideways on a phone", detail: c ? `It reaches furthest at ${sel(c)}${o.count > 1 ? `, with ${o.count - 1} more past the edge` : ""}.` : "Something is wider than the screen.", evidence: `${o.scrollWidth}px wide in a ${vw}px viewport`, selector: c ? sel(c) : undefined, box: c ? box(c) : undefined });
    }
  }

  /* ── Text cut off without an ellipsis ── */
  if (theme === "light") {
    let clipped = 0;
    for (const el of textEls) {
      const cs = getComputedStyle(el);
      if (!/hidden|clip/.test(cs.overflowX + cs.overflow) || cs.textOverflow === "ellipsis") continue;
      // A fade at the end says there's more as an ellipsis does: the cut text choice's fade option.
      const faded = (n) => n && n !== document.body && ((cs2) => (cs2.maskImage && cs2.maskImage !== "none") || (cs2.webkitMaskImage && cs2.webkitMaskImage !== "none"))(getComputedStyle(n));
      if (faded(el) || faded(el.parentElement) || faded(el.parentElement?.parentElement)) continue;
      if (el.scrollWidth <= el.clientWidth + 2 && el.scrollHeight <= el.clientHeight + 2) continue;
      if (cs.webkitLineClamp && cs.webkitLineClamp !== "none") continue;
      if (clipped++ < 4)
        push({ rule: "layout/clipped-text", law: "type.cut-text-reads-in-full", severity: "warning", title: "Text is cut off", detail: `"${el.textContent.trim().slice(0, 50)}" overflows a box that hides it, with no ellipsis to say there's more.`, selector: sel(el), box: box(el) });
    }
  }

  if (firstPass) {
    /* ── Type: the ladder as rendered ── */
    const sizes = new Map();
    const weights = new Set();
    let tiny = 0;
    for (const el of textEls) {
      const cs = getComputedStyle(el);
      const s = Math.round(parseFloat(cs.fontSize) * 2) / 2;
      sizes.set(s, (sizes.get(s) ?? 0) + 1);
      weights.add(Number(cs.fontWeight) || 400);
      if (s < floor && !el.closest("sup, sub, svg") && tiny++ < 3)
        push({ rule: "type/tiny-text", law: "type.sizes-belong-to-roles", severity: "warning", title: `Text below the ${floor}px floor`, detail: `"${el.textContent.trim().slice(0, 40)}" is set at ${s}px.`, evidence: `${s}px`, selector: sel(el), box: box(el) });
    }
    // Display sizes (32px and up) are their own tier; the ladder is what sits under them.
    const ladder = [...sizes.keys()].filter((s) => s < 32).sort((a, b) => a - b);
    if (ladder.length > 8)
      push({ rule: "type/many-sizes", law: "type.sizes-belong-to-roles", severity: "warning", title: `${ladder.length} text sizes below the display tier`, detail: "A scale nobody chose. Assign each size to a role and fold the strays onto the ladder.", evidence: ladder.join(", ") + "px" });
    if (weights.size > 3)
      push({ rule: "type/many-weights", law: "type.every-weight-has-a-job", severity: "warning", title: `${weights.size} font weights on one page`, detail: "Two weights, each with one job, read as a system; four read as four templates.", evidence: [...weights].sort().join(", ") });
    for (const p of [...document.querySelectorAll("p, li")].filter((el) => visible(el) && el.textContent.trim().length > 240)) {
      const cs = getComputedStyle(p);
      // Measure the lines the text actually sets, not the box: a short paragraph in a wide card isn't a long measure.
      const range = document.createRange();
      range.selectNodeContents(p);
      const lines = [...range.getClientRects()].filter((r) => r.width > 0 && r.height > 0);
      const tops = new Set(lines.map((r) => Math.round(r.top)));
      if (tops.size < 3) continue;
      const widest = Math.max(...lines.map((r) => r.width));
      const perLine = widest / (parseFloat(cs.fontSize) * 0.5);
      if (perLine > 95) {
        push({ rule: "type/long-measure", law: "layout.one-reading-measure", severity: "warning", title: "Lines too long to read comfortably", detail: "Running text past ~80 characters a line makes the eye lose its place on the return sweep. Cap the column.", evidence: `≈ ${Math.round(perLine)} characters a line`, selector: sel(p), box: box(p) });
        break;
      }
    }

    /* ── The page's look, for comparing it with its sibling pages (audit/siblings.mjs) ──
       Each value with how many elements use it, and where the first one is, so a stray can be shown. */
    const look = { families: {}, sizes: {}, weights: {}, colors: {}, surfaces: {}, radii: {}, gaps: {}, pads: {}, h1: null, measure: null, at: {} };
    const note = (dim, key, el) => {
      look[dim][key] = (look[dim][key] ?? 0) + 1;
      if (!look.at[`${dim}|${key}`]) look.at[`${dim}|${key}`] = { selector: sel(el), box: box(el) };
    };
    const colorKey = (str) => {
      const [r, g, b, a] = rgba(str);
      return a >= 0.995 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${Math.round(a * 100) / 100})`;
    };
    const px = (v) => Math.round(parseFloat(v) || 0);
    // Code is content with a palette of its own (syntax colours, a mono face): not the page's look.
    for (const el of textEls) {
      if (el.closest("pre, code, kbd, samp")) continue;
      const cs = getComputedStyle(el);
      note("families", cs.fontFamily.split(",")[0].replace(/["']/g, "").trim(), el);
      note("sizes", `${Math.round(parseFloat(cs.fontSize) * 2) / 2}px`, el);
      note("weights", String(Number(cs.fontWeight) || 400), el);
      note("colors", colorKey(cs.color), el);
    }
    const h1 = [...document.querySelectorAll("h1")].find(visible);
    if (h1) {
      const cs = getComputedStyle(h1);
      look.h1 = `${Math.round(parseFloat(cs.fontSize))}px ${Number(cs.fontWeight) || 400} ${cs.fontFamily.split(",")[0].replace(/["']/g, "").trim()}`;
      look.at["h1"] = { selector: sel(h1), box: box(h1) };
    }
    const widths = [...document.querySelectorAll("p")].filter((el) => visible(el) && el.textContent.trim().length > 80).map((el) => Math.round(el.getBoundingClientRect().width)).sort((a, b) => a - b);
    if (widths.length) look.measure = widths[Math.floor(widths.length / 2)];
    let seen = 0;
    for (const el of document.body.querySelectorAll("*")) {
      if (seen++ > 4000) break;
      if (["SCRIPT", "STYLE", "SVG", "PATH", "IMG", "VIDEO", "CANVAS", "IFRAME"].includes(el.tagName.toUpperCase()) || el.closest('[role="img"], svg') || !visible(el)) continue;
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      if ((cs.display === "flex" || cs.display === "grid" || cs.display === "inline-flex" || cs.display === "inline-grid") && el.children.length > 1) {
        for (const g of new Set([cs.rowGap, cs.columnGap])) if (px(g) > 0) note("gaps", `${px(g)}px`, el);
      }
      const bg = rgba(cs.backgroundColor);
      const edged = parseFloat(cs.borderTopWidth) > 0 || cs.boxShadow !== "none";
      if (r.width < 40 || r.height < 24 || (bg[3] === 0 && !edged)) continue;
      // A box: something with its own fill or edge. Its fill, its corner and its inset are the look.
      if (bg[3] > 0 && el !== document.body && el !== document.documentElement) note("surfaces", colorKey(cs.backgroundColor), el);
      if (px(cs.borderTopLeftRadius) > 0) note("radii", `${px(cs.borderTopLeftRadius)}px`, el);
      for (const v of new Set([px(cs.paddingTop), px(cs.paddingLeft)])) if (v > 0) note("pads", `${v}px`, el);
    }
    meta.look = look;

    /* ── Copy: words that read as unfinished, cute or vague ── */
    // Copy is read from the page minus its illustrations.
    // Artwork, quotations and the reader's own content aren't the product's voice.
    const notOurs = [...document.querySelectorAll('[role="img"], blockquote, q, [data-user-content], [contenteditable="true"], textarea')].map((n) => n.innerText || n.value || "").filter(Boolean);
    const quoted = document.body.innerText.match(/[“"][^“”"\n]{8,400}[”"]/g) ?? [];
    const bodyText = [...notOurs, ...quoted].reduce((text, p) => text.replace(p, ""), document.body.innerText);
    const say = (re, rule, severity, title, detail, law) => {
      const m = bodyText.match(re);
      if (m) push({ rule, law, severity, title, detail, evidence: `"${m[0].trim().slice(0, 80)}"` });
    };
    say(/lorem ipsum[^.]{0,40}|\bTODO\b|\bTBD\b|\[object Object\]|\bundefined\b|\bNaN\b/i, "copy/placeholder-text", "error", "Placeholder or broken text on the page", "Leftover filler, or a value that failed to render.", "patterns.form-keeps-its-promise");
    say(/\b(oops|whoops|uh[- ]oh)\b[^.!\n]{0,60}/i, "copy/interjection", "warning", "An interjection where a plain message belongs", "Say what happened and what to do; \"Oops\" sounds insincere at the worst moment.", "patterns.one-voice");
    say(/\bwe('re| are) (having trouble|sorry|unable)[^.!\n]{0,50}|\bwe (couldn't|can't|could not|were unable to|weren't able to)\b[^.!\n]{0,50}/i, "copy/we", "warning", "\"We\" in an error message", "The reader can't tell who \"we\" is. Name what happened to the thing: \"Couldn't load the report\".", "patterns.one-voice");
    say(/\bsuccessfully\b[^.!\n]{0,40}/i, "copy/successfully", "info", "\"Successfully\" in a message", "The outcome is the message: \"Project created\", not \"Project successfully created\".", "patterns.one-voice");
    if (viewport === "phone") say(/\bclick (here|on|the|to)\b[^.!\n]{0,40}/i, "copy/device-verb", "info", "\"Click\" on a touch layout", "Use \"tap\" on touch, or \"select\"/\"open\" where both apply.", "patterns.one-voice");

    /* ── AI slop: the tells of a page nobody designed ── */
    const slop = (rule, title, detail, evidence, el, severity = "warning", law) =>
      push({ rule, law, severity, title, detail, evidence, selector: el ? sel(el) : undefined, box: el ? box(el) : undefined });

    const generic = bodyText.match(/\b(unlock the (full )?power|supercharge|revolutioni[sz]e|next[- ]level|seamless(ly)?|elevate your|game[- ]chang(er|ing)|cutting[- ]edge|all[- ]in[- ]one (platform|solution)|in (just )?(a few )?(seconds|minutes)|built for the future|harness the power|effortless(ly)?|empower(s|ing)? (you|teams))\b/gi);
    if (generic?.length) slop("slop/generic-copy", "Stock marketing phrases", "These lines could sit on any product's page. Say what this one does, for whom, in its own nouns.", [...new Set(generic.map((g) => g.toLowerCase()))].slice(0, 5).join(", "), null, "warning", "patterns.one-voice");

    const brands = bodyText.match(/\b(Acme( Corp| Inc)?|Globex|Initech|Hooli|Umbrella Corp|Contoso|Lorem Co)\b/);
    if (brands) slop("slop/placeholder-brands", "Placeholder company names", "Logos or testimonials from companies that don't exist read as fake social proof.", brands[0], null, "warning");

    let gradientText = null;
    let purple = null;
    let glass = 0;
    let emoji = 0;
    let emojiEl = null;
    let eyebrows = 0;
    for (const el of document.body.querySelectorAll("*")) {
      if (!visible(el)) continue;
      const cs = getComputedStyle(el);
      if (cs.backdropFilter && cs.backdropFilter !== "none" && !el.matches("button, a, [role=button]")) glass++;
      const img = cs.backgroundImage;
      if (img && img.includes("gradient")) {
        if (!gradientText && (cs.backgroundClip === "text" || cs.webkitBackgroundClip === "text")) gradientText = el;
        const r = el.getBoundingClientRect();
        if (!purple && r.width > vw * 0.6 && r.height > 240) {
          const hues = [...img.matchAll(/rgba?\((\d+),\s*(\d+),\s*(\d+)/g)].map(([, r, g, b]) => {
            const [R, G, B] = [r, g, b].map((v) => v / 255);
            const max = Math.max(R, G, B);
            const min = Math.min(R, G, B);
            if (max - min < 0.2) return null;
            const h = max === R ? ((G - B) / (max - min)) % 6 : max === G ? (B - R) / (max - min) + 2 : (R - G) / (max - min) + 4;
            return (h * 60 + 360) % 360;
          });
          if (hues.some((h) => h !== null && h >= 245 && h <= 300)) purple = el;
        }
      }
      if (/^(LI|H2|H3|H4|P|BUTTON|A|SPAN)$/.test(el.tagName) && el.children.length <= 2 && /^\s*\p{Extended_Pictographic}/u.test(el.textContent)) {
        emoji++;
        emojiEl ??= el;
      }
      if (cs.textTransform === "uppercase" && parseFloat(cs.letterSpacing) > parseFloat(cs.fontSize) * 0.05 && parseFloat(cs.fontSize) <= 14) {
        const next = el.nextElementSibling;
        if (next && /^H[1-4]$/.test(next.tagName)) eyebrows++;
      }
    }
    if (gradientText) slop("slop/gradient-text", "Gradient-filled headline text", "A signature of generated landing pages; it also drops contrast where the gradient goes light. Set the headline in ink and let the words carry it.", null, gradientText, "warning", "color.every-hue-has-a-job");
    if (purple) slop("slop/purple-gradient", "A large purple gradient panel", "The default \"AI product\" hero. Use the brand's own colour, or none.", null, purple, "warning", "color.every-hue-has-a-job");
    if (glass > 4) slop("slop/glass-everywhere", "Frosted glass on many surfaces", "Translucency is for chrome over moving content. On everything it's texture, and it costs every frame.", `${glass} elements with backdrop-filter`, null, "warning", "depth.translucency-is-earned");
    if (emoji >= 3) slop("slop/emoji-bullets", "Emoji used as icons or bullets", "Emoji at the start of headings and list items read as generated. Use the product's icon set, or nothing.", `${emoji} elements`, emojiEl, "info");
    if (eyebrows >= 3) slop("slop/eyebrows", "An uppercase eyebrow over every heading", "Spaced capitals above each section heading is a template habit; let the heading open the section.", `${eyebrows} headings`, null, "info", "type dials");

    // Many same-styled bordered or shadowed siblings: the card grid that boxes everything.
    for (const parent of document.body.querySelectorAll("*")) {
      const kids = [...parent.children].filter(visible);
      if (kids.length < 6) continue;
      const cls = kids[0].className;
      if (typeof cls !== "string" || !cls || !kids.every((k) => k.className === cls)) continue;
      const cs = getComputedStyle(kids[0]);
      const boxed = (parseFloat(cs.borderTopWidth) > 0 || cs.boxShadow !== "none") && parseFloat(cs.borderTopLeftRadius) > 0;
      if (boxed && !parent.matches("ul[role=listbox], table, tbody, nav")) {
        slop("slop/card-grid", "A grid of identical boxed cards", "Every item in its own bordered card reads as a template. Sit the items on the page, parted by space or hairlines; keep a card for one object taken in whole.", `${kids.length} cards`, parent, "info", "depth.card-is-one-object");
        break;
      }
    }
  }

  /* ── Trial checks (audit.mjs's TRIAL): notes, at most three a rule a page, while their precision is measured ── */
  if (firstPass) {
    const counts = {};
    const note = (f) => {
      counts[f.rule] = (counts[f.rule] ?? 0) + 1;
      if (counts[f.rule] <= 3) push({ severity: "info", ...f });
    };
    const cssOf = (el) => getComputedStyle(el);
    const pxOf = (v) => parseFloat(v) || 0;
    const r1 = (v) => Math.round(v * 10) / 10;
    // Drawn, whether or not it's hidden from assistive technology: a decorative svg is still on the page.
    const drawn = (el) => {
      const r = el.getBoundingClientRect();
      if (r.width <= 1 || r.height <= 1) return false;
      const cs = cssOf(el);
      return cs.visibility !== "hidden" && cs.display !== "none" && Number(cs.opacity) > 0;
    };
    const chroma = (str) => {
      const [r, g, b, a] = rgba(str);
      return a < 0.2 ? 0 : Math.max(r, g, b) - Math.min(r, g, b);
    };
    const edgeColours = (cs) => ["Top", "Right", "Bottom", "Left"].filter((s) => pxOf(cs[`border${s}Width`]) > 0 && cs[`border${s}Style`] !== "none").map((s) => cs[`border${s}Color`]);
    // Drawn as a box: a fill, an edge, a ring or an image. A ghost control's height and corner can't be seen.
    const filled = (cs) => rgba(cs.backgroundColor)[3] > 0.05 || edgeColours(cs).some((c) => rgba(c)[3] > 0.05) || cs.boxShadow !== "none" || cs.backgroundImage !== "none";
    // The corner as drawn: a percentage resolves against the box, and no corner rounds past half the short side.
    const radiusOf = (el) => {
      const cs = cssOf(el);
      const r = el.getBoundingClientRect();
      const raw = cs.borderTopLeftRadius.split(" ")[0];
      const v = raw.endsWith("%") ? (parseFloat(raw) / 100) * Math.min(r.width, r.height) : pxOf(raw);
      return Math.min(v, Math.min(r.width, r.height) / 2);
    };
    const isPill = (el) => {
      const r = el.getBoundingClientRect();
      return radiusOf(el) >= r.height / 2 - 0.5;
    };
    /** One rendered line of an element's own text: its height, from the text itself, since line-height may be "normal". */
    const lineOf = (el) => {
      const cs = cssOf(el);
      const lh = parseFloat(cs.lineHeight);
      if (Number.isFinite(lh)) return lh;
      const t = [...el.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());
      if (t) {
        const range = document.createRange();
        range.selectNodeContents(t);
        const rect = range.getClientRects()[0];
        if (rect?.height) return rect.height;
      }
      return pxOf(cs.fontSize) * 1.2;
    };
    const ownText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    const main = document.querySelector("main, [role=main]");

    /* layout/row-mismatch: controls side by side share one height, and one corner. */
    const CONTROL = "input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]):not([type=color]), select, textarea, button, [role=button], [role=combobox], [role=switch]";
    const SEGMENTED = "[role=group], [role=radiogroup], [role=tablist], [class*=segment]";
    /** What a row's child draws as a control: itself, a segmented group or field wrapper drawn round its controls, or the one control inside a plain wrapper. */
    const faceOf = (child) => {
      if (!visible(child)) return null;
      if (child.matches(CONTROL)) return child;
      const inner = [...child.querySelectorAll(CONTROL)].filter(visible);
      if (!inner.length) return null;
      const cs = cssOf(child);
      if (child.matches(SEGMENTED) && inner.length > 1) return filled(cs) ? child : null;
      // A field drawn on its wrapper (an input with an icon, or a clear button, inside one frame): the frame is the control.
      if (filled(cs) && inner.some((c) => c.matches("input, select, textarea, [role=combobox]"))) return child;
      if (inner.length === 1 && !filled(cs) && child.textContent.trim() === (inner[0].textContent || "").trim()) return inner[0];
      return null;
    };
    const seenParents = new Set();
    for (const control of interactive.filter((el) => el.matches(CONTROL))) {
      const parent = control.parentElement?.matches(CONTROL) ? null : control.parentElement;
      for (const p of [parent, parent?.parentElement]) {
        if (!p || seenParents.has(p)) continue;
        seenParents.add(p);
        const faces = [...p.children]
          .map(faceOf)
          .filter((f) => f && filled(cssOf(f)))
          // A multi-line text area is a composer, not a control of the row's height.
          .filter((f) => !(f.tagName === "TEXTAREA" && f.getBoundingClientRect().height > 48))
          .map((el) => ({ el, r: el.getBoundingClientRect() }));
        if (faces.length < 2) continue;
        // One row: the faces sit side by side, and their centres line up.
        faces.sort((a, b) => a.r.left - b.r.left);
        const row = [faces[0]];
        for (const f of faces.slice(1)) {
          const last = row[row.length - 1];
          const cy = (x) => x.r.top + x.r.height / 2;
          if (f.r.left >= last.r.right - 1 && Math.abs(cy(f) - cy(row[0])) <= 4) row.push(f);
        }
        if (row.length < 2) continue;
        // An icon-only control drawn inside a field isn't the field's neighbour; a switch sizes to its label's line, not the control height.
        const kept = row.filter((f) => !f.el.matches("[role=switch]") && !row.some((o) => o !== f && o.r.left <= f.r.left && o.r.right >= f.r.right && o.r.top <= f.r.top && o.r.bottom >= f.r.bottom));
        if (kept.length < 2) continue;
        const hs = kept.map((f) => f.r.height);
        const tall = kept[hs.indexOf(Math.max(...hs))];
        const short = kept[hs.indexOf(Math.min(...hs))];
        const name = (el) => (el.matches("input, select, textarea") ? el.tagName.toLowerCase() : accessibleName(el)?.replace(/\s+/g, " ").slice(0, 24) || el.tagName.toLowerCase());
        if (Math.max(...hs) - Math.min(...hs) > 2) {
          note({ rule: "layout/row-mismatch", law: "layout.controls-in-a-row-match", title: "Controls in one row at two heights", detail: `"${name(tall.el)}" stands ${r1(tall.r.height - short.r.height)}px taller than "${name(short.el)}" beside it. Controls set side by side take one control height, so the row reads as one kit.`, evidence: `heights ${kept.map((f) => `${r1(f.r.height)}px`).join(", ")}`, selector: sel(p), box: box(p) });
          continue;
        }
        // Corners: a pill beside a rounded rectangle is a choice of shape, judged elsewhere; two rounded rectangles share one radius.
        // A joined group (a field with its button attached, a split button) squares the corners where its faces meet: not judged.
        const corners = (el) => ["TopLeft", "TopRight", "BottomRight", "BottomLeft"].map((c) => pxOf(cssOf(el)[`border${c}Radius`]));
        const joined = (f) => kept.some((o) => o !== f && Math.max(o.r.left - f.r.right, f.r.left - o.r.right) <= 1) || Math.max(...corners(f.el)) - Math.min(...corners(f.el)) > 1;
        const square = kept.filter((f) => !isPill(f.el) && !joined(f));
        const rs = square.map((f) => radiusOf(f.el));
        if (square.length >= 2 && Math.max(...rs) - Math.min(...rs) > 1)
          note({ rule: "layout/row-mismatch", law: "layout.one-corner-character", title: "Controls in one row with two corners", detail: `Side by side, "${name(square[rs.indexOf(Math.max(...rs))].el)}" rounds at ${r1(Math.max(...rs))}px and "${name(square[rs.indexOf(Math.min(...rs))].el)}" at ${r1(Math.min(...rs))}px. Siblings share one radius.`, evidence: `radii ${rs.map((v) => `${r1(v)}px`).join(", ")}`, selector: sel(p), box: box(p) });
      }
    }

    /* type/mark-over-label: an icon, count or badge beside a label is no taller than its line, and no larger than its text. */
    const LOGO = /logo|brand|wordmark/i;
    const markLabel = (mark) => {
      const mr = mark.getBoundingClientRect();
      const cy = mr.top + mr.height / 2;
      const p = mark.parentElement;
      if (!p) return null;
      const candidates = [];
      for (const n of [mark.previousSibling, mark.nextSibling, mark.previousElementSibling, mark.nextElementSibling]) {
        if (!n) continue;
        if (n.nodeType === 3 && n.textContent.trim().length > 1) candidates.push(p);
        if (n.nodeType === 1 && textEls.has(n) && n.children.length === 0) candidates.push(n);
      }
      for (const el of candidates) {
        if (el.contains(mark) && el !== p) continue;
        const text = el === p ? [...p.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim() : el.textContent.trim();
        // A label is short words on one line beside the mark.
        if (!/\p{L}/u.test(text) || text.length > 60) continue;
        const range = document.createRange();
        const t = el === p ? [...p.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim()) : el;
        range.selectNodeContents(t);
        const rects = [...range.getClientRects()].filter((r) => r.width > 0);
        if (!rects.length || new Set(rects.map((r) => Math.round(r.top))).size > 1) continue;
        const lr = rects[0];
        if (cy < lr.top || cy > lr.bottom) continue;
        const gap = Math.max(lr.left - mr.right, mr.left - lr.right);
        if (gap > 24) continue;
        return { el, line: lineOf(el), size: pxOf(cssOf(el).fontSize) };
      }
      return null;
    };
    for (const svg of document.querySelectorAll("svg")) {
      if (counts["type/mark-over-label"] >= 3) break;
      if (svg.parentElement?.closest("svg") || !drawn(svg) || svg.closest('[role="img"]:not(svg), kbd, a[href="/"]')) continue;
      const r = svg.getBoundingClientRect();
      // An icon is about square and small; a logo, a sparkline or an illustration isn't a mark.
      if (r.width / r.height > 1.4 || r.height / r.width > 1.4 || r.height > 40) continue;
      if ([svg, svg.parentElement, svg.parentElement?.parentElement].some((n) => n && LOGO.test(`${n.getAttribute("class") ?? ""} ${n.id} ${n.getAttribute("aria-label") ?? ""}`))) continue;
      const label = markLabel(svg);
      if (!label) continue;
      // The drawn glyph, not its box: a 24-unit grid with padding draws smaller than the box it sits in.
      let glyph = r.height;
      try {
        const b = svg.getBBox();
        const vb = svg.viewBox?.baseVal;
        const scale = vb && vb.height ? Math.min(r.width / vb.width, r.height / vb.height) : 1;
        if (b.height > 0) glyph = Math.min(r.height, Math.max(b.width, b.height) * scale);
      } catch {}
      if (glyph > label.line + 2)
        note({ rule: "type/mark-over-label", law: "type.marks-match-their-text", title: "An icon taller than the line it sits on", detail: `It draws ${r1(glyph)}px beside "${label.el === svg.parentElement ? [...svg.parentElement.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim().slice(0, 30) : label.el.textContent.trim().slice(0, 30)}", whose line is ${r1(label.line)}px, so it's read before the word. Size the glyph to its text.`, evidence: `icon ${r1(glyph)}px, line ${r1(label.line)}px`, selector: sel(svg), box: box(svg) });
    }
    for (const el of document.body.querySelectorAll("span, b, strong, em, small, sup, mark, div, i, output, data, [class*=badge], [class*=count]")) {
      if (counts["type/mark-over-label"] >= 3) break;
      const text = el.textContent.trim();
      if (!/^\+?\d{1,3}\+?$/.test(text) || text.length > 3 || el.children.length || !visible(el)) continue;
      const cs = cssOf(el);
      if (!(rgba(cs.backgroundColor)[3] > 0.05 || edgeColours(cs).length)) continue;
      const label = markLabel(el);
      if (!label) continue;
      const r = el.getBoundingClientRect();
      const size = pxOf(cs.fontSize);
      const what = `"${label.el.textContent.trim().slice(0, 30)}"`;
      if (r.height > label.line + 2)
        note({ rule: "type/mark-over-label", law: "type.marks-match-their-text", title: "A count taller than its label's line", detail: `The count stands ${r1(r.height)}px beside ${what}, whose line is ${r1(label.line)}px, and outweighs what it counts. Fit the pill to the line.`, evidence: `count ${r1(r.height)}px, line ${r1(label.line)}px`, selector: sel(el), box: box(el) });
      else if (size > label.size + 0.5)
        note({ rule: "type/mark-over-label", law: "type.marks-match-their-text", title: "A count set larger than its label", detail: `The count is ${r1(size)}px beside ${what} at ${r1(label.size)}px. A count may sit a step smaller than its label, never larger.`, evidence: `count ${r1(size)}px, label ${r1(label.size)}px`, selector: sel(el), box: box(el) });
    }

    /* type/rank-inverted: nothing in the content is set larger than the page's top heading. */
    if (main) {
      const h1 = [...main.querySelectorAll("h1")].find(visible);
      const top = h1 ?? [...main.querySelectorAll("h2")].find(visible);
      if (top) {
        // With the page's title in the header bar as chrome, the first h2 may be a figure's label, and a figure may
        // rise to the title size the content never sets (type.size-follows-rank): there, only lower headings over every h2 are judged.
        const capEl = h1 ?? [...main.querySelectorAll("h2")].filter(visible).reduce((a, b) => (pxOf(cssOf(b).fontSize) > pxOf(cssOf(a).fontSize) ? b : a));
        const cap = pxOf(cssOf(capEl).fontSize);
        let worst = null;
        for (const el of textEls) {
          if (!main.contains(el) || top.contains(el) || el.closest('[role="img"], svg')) continue;
          // Text with no letter or digit is an icon font or a rule, not a rank.
          if (!/[\p{L}\p{N}]/u.test(el.textContent)) continue;
          const size = pxOf(cssOf(el).fontSize);
          const heading = el.closest("h1, h2, h3, h4, h5, h6, [role=heading]");
          if (!h1 && !el.closest("h3, h4, h5, h6")) continue;
          if (size >= 32 && !heading) continue;
          if (size > cap + 1 && (!worst || size > worst.size)) worst = { el, size };
        }
        if (worst)
          note({ rule: "type/rank-inverted", law: "type.size-follows-rank", title: "Something set larger than the page's top heading", detail: `"${worst.el.textContent.trim().slice(0, 40)}" is ${r1(worst.size)}px, over the ${r1(cap)}px of "${capEl.textContent.trim().slice(0, 40)}", so the eye lands on it before it knows where it is. Size follows rank.`, evidence: `${r1(worst.size)}px over a ${r1(cap)}px ${h1 ? "top heading" : "h2"}`, selector: sel(worst.el), box: box(worst.el) });
      }
    }

    /* color/error-not-danger: an invalid field's edge and its message take the danger hue, never ink. */
    for (const field of document.querySelectorAll('[aria-invalid="true"]')) {
      if (!visible(field)) continue;
      const cs = cssOf(field);
      const edges = edgeColours(cs);
      // A field drawn without a border of its own takes its edge from a frame hugging it, a ring or an outline;
      // a card round a group of options is not its edge. A faint colour draws no edge to judge.
      const fr = field.getBoundingClientRect();
      const parent = field.parentElement;
      const hugs = parent && filled(cssOf(parent)) && Math.abs(parent.getBoundingClientRect().height - fr.height) <= 4;
      const frame = edges.length || !hugs ? null : parent;
      const all = [...edges, ...(frame ? edgeColours(cssOf(frame)) : [])];
      for (const s of [cs, frame && cssOf(frame)].filter(Boolean)) {
        if (s.boxShadow !== "none") all.push(...(s.boxShadow.match(/rgba?\([^)]*\)/g) ?? []));
        if (s.outlineStyle !== "none" && pxOf(s.outlineWidth) > 0) all.push(s.outlineColor);
      }
      for (let i = all.length - 1; i >= 0; i--) if (rgba(all[i])[3] < 0.2) all.splice(i, 1);
      const ids = `${field.getAttribute("aria-errormessage") ?? ""} ${field.getAttribute("aria-describedby") ?? ""}`.split(/\s+/).filter(Boolean);
      const messages = [...new Set(ids.map((id) => document.getElementById(id)).filter((m) => m && visible(m) && m.textContent.trim()))];
      const edgeInk = all.length > 0 && all.every((c) => chroma(c) < 40);
      const msgInk = messages.length > 0 && messages.every((m) => chroma(cssOf(m).color) < 40);
      if (!edgeInk && !msgInk) continue;
      const parts = [edgeInk && "its edge", msgInk && `its message ("${messages[0].textContent.trim().slice(0, 40)}")`].filter(Boolean).join(" and ");
      note({ rule: "color/error-not-danger", law: "color.status-hues-mean-status", title: "An error drawn in ink", detail: `The field is marked invalid, but ${parts} ${edgeInk && msgInk ? "are" : "is"} drawn in a neutral colour. An invalid field's edge and its message take the danger foreground.`, evidence: [edgeInk && `edge ${hex(rgba(all[0]))}`, msgInk && `message ${hex(rgba(cssOf(messages[0]).color))}`].filter(Boolean).join(", "), selector: sel(field), box: box(field) });
    }

    /* layout/pill-padding: a pill is wider in its padding than it is tall. */
    for (const el of document.body.querySelectorAll("*")) {
      if (counts["layout/pill-padding"] >= 3) break;
      if (el.matches("input, select, textarea, option, svg, svg *") || !ownText(el) || !visible(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.height < 16 || r.height > 40 || Math.abs(r.width - r.height) <= 2) continue;
      const cs = cssOf(el);
      if (!(rgba(cs.backgroundColor)[3] > 0.05 || edgeColours(cs).length) || !isPill(el)) continue;
      // A side holding an icon, dot or × gives its padding to the mark: judge the roomier side.
      const side = Math.max(pxOf(cs.paddingLeft), pxOf(cs.paddingRight));
      const top = (pxOf(cs.paddingTop) + pxOf(cs.paddingBottom)) / 2;
      if (side < 1.5 * top)
        note({ rule: "layout/pill-padding", law: "layout.one-corner-character", title: "A pill padded tighter at the sides than the top", detail: `"${el.textContent.trim().slice(0, 30)}" has ${r1(side)}px at the side and ${r1(top)}px top and bottom, so its words crowd the round ends. Give a pill about twice its top padding at the sides.`, evidence: `padding ${r1(top)}px ${r1(side)}px, ${r1(r.height)}px tall`, selector: sel(el), box: box(el) });
    }

    /* patterns/empty-no-glyph: an empty state carries a glyph, so the emptiness reads as designed. */
    const EMPTY = /^(no .{1,40} yet\b|nothing (here|to show|yet)\b|no (results|items|data)(\s+(found|yet|to show|available|here|match(es|ing)?|for|in|from|on)\b|\s*[.!:]?$))/i;
    const glyphIn = (n) => n && (n.matches("svg, img, [role=img]") || n.querySelector("svg, img, [role=img]"));
    const emptied = new Set();
    for (const el of textEls) {
      const text = el.textContent.replace(/\s+/g, " ").trim();
      if (text.length > 160 || !EMPTY.test(text.slice(0, 60)) || el.closest("td, th, option, label, button, a, select, [role=option], [role=menuitem]")) continue;
      // The innermost holder only; its block may be a copy wrapper inside the state, so climb while the text around stays short.
      if ([...textEls].some((o) => o !== el && el.contains(o) && EMPTY.test(o.textContent.trim().slice(0, 60)))) continue;
      const chain = [el, el.parentElement];
      for (let n = el.parentElement?.parentElement; n && !n.matches("body, main, [role=main]") && n.textContent.trim().length <= text.length + 160 && chain.length < 4; n = n.parentElement) chain.push(n);
      if (chain.some((n) => glyphIn(n))) continue;
      const block = el.parentElement && el.parentElement !== document.body ? el.parentElement : el;
      if (emptied.has(block)) continue;
      emptied.add(block);
      note({ rule: "patterns/empty-no-glyph", law: "patterns dial: empty-state glyph", title: "An empty state with no glyph", detail: `"${text.slice(0, 50)}" stands alone. Where the preset gives an empty state a glyph, it sits above the line and the action, and tells the reader the emptiness is designed, not broken.`, evidence: `"${text.slice(0, 60)}"`, selector: sel(block), box: box(block) });
    }
  }

  return out;
}
