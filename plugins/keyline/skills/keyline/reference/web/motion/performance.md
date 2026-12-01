# Motion performance on the web

The code behind `motion.scroll-work-once-a-frame` and `motion.animate-without-reflow`. Why each piece is shaped this way is in `domains/motion/performance.md`, under the same headings.

## The one scroll shape

At its smallest, with `update` clearing the flag:

```ts
let ticking = false;
const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
window.addEventListener("scroll", onScroll, { passive: true });
```

In full, with teardown:

```ts
function onScrollFrame(update: () => void): () => void {
  let ticking = false;
  const run = () => { ticking = false; update(); };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } };
  update();                                                   // correct on a page loaded already scrolled
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);                // a resize invalidates the same measurements
  return () => {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
  };
}
```

- **`passive: true`**, as the handler never calls `preventDefault()`; without it every scroll event blocks on your JavaScript.
- **The `ticking` flag** makes a burst of events one measurement per painted frame.
- **No `throttle` or `debounce`.**
- **One listener per behaviour**, torn down on unmount. In a component, make the effect's dependency a value, not a fresh array — `ids.join("|")` — or the listener rebuilds every render.

A purely visual effect can use CSS scroll-driven animations (`animation-timeline: scroll()` or `view()`), off the main thread with no listener, behind `@supports (animation-timeline: scroll())` with a static fallback and inside `prefers-reduced-motion: no-preference`.

## Hysteresis

Example values: a 6px dead zone each way, always expanded within 24px of the top.

```ts
const update = () => {
  const y = window.scrollY;
  const atBottom = y + window.innerHeight >= document.documentElement.scrollHeight - 2;
  if (y < 24 || atBottom) setCollapsed(false);   // always expanded at either end — checked first
  else if (y > last + 6) setCollapsed(true);     // 6px of downward intent
  else if (y < last - 6) setCollapsed(false);    // 6px of upward intent
  last = y;
};
```

The `- 2` absorbs sub-pixel rounding on fractional device pixel ratios.

## Scroll spies

```ts
const READING_LINE = 120;   // px below the viewport top; an example value
const update = () => {
  let current = ids[0];
  for (const id of ids) {
    const el = document.getElementById(id);
    if (!el) continue;
    if (el.getBoundingClientRect().top > READING_LINE) break;   // document order: stop at the first not yet passed
    current = id;
  }
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) current = ids.at(-1)!;
  setActive((prev) => (prev === current ? prev : current));
};
```

- **A reading line, not an `IntersectionObserver`.**
- **Match `scroll-margin-top` to the line**, a little smaller, within ~10px.
- **`history.replaceState` for the hash**, not router navigation, which runs the app's own scroll handling and cuts the smooth scroll short.

## What to animate

`width`, `height`, `top`, `left`, `margin` and `padding` lay out on every frame; `transform` and `opacity` don't. **Name every property:** `transition: color, background-color, translate`, never `transition: all` or Tailwind's `transition-all`.

**A justified exception** is one absolutely positioned, `pointer-events: none` element outside the flow, like the shared highlight.

**Animating to auto** without measuring:

```css
.region { display: grid; grid-template-rows: 0fr; transition: grid-template-rows <duration.overlay> <ease.standard>; }
.region[data-open] { grid-template-rows: 1fr; }
.region > * { min-height: 0; overflow: hidden; }
```

The same works on columns with `min-width: 0`. Where supported, `interpolate-size: allow-keywords` lets `height: auto` transition directly; a detector that warns on any `height` transition will flag it, so record the exception. The collapsed region stays mounted, with `inert` (the layout guide's disclosure law).

**Transforms and `backdrop-filter`.** A transformed or filtered ancestor weakens `backdrop-filter` beneath it: animate the wrapper, filter a child (the depth guide's wrapper and surface).

**`will-change`** only on an element about to animate, removed after.

## Escalating to the GPU

Draw the one element on a WebGL canvas above the view and animate its rectangle in a uniform.

- **The drawn element has no semantics of its own** (`alt=""`, labels elsewhere).
- **Setup returns `null`, never throws.** Inside a React effect, an exception takes the view down instead of falling back. Check for a linked program rather than trusting the constructor; on `null` the caller keeps its `<img>`, which also serves reduced motion, no WebGL, and a context lost later.
- **Mipmaps, trilinear filtering**, so a large image drawn small doesn't shimmer.
- **Soften the last pixel of the edge.** Fade alpha only, on a non-premultiplied context.
- **Don't call `WEBGL_lose_context.loseContext()` on teardown.** Frameworks reuse the canvas node across remounts, and a force-lost context silently poisons it.
