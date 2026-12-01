# Motion guards on the web

The code behind `motion.reduced-motion-substitutes`, `motion.never-owns-visibility` and `motion.set-pieces-play-once`. The substitution table, which reader each guard saves, and the set piece rules are in `domains/motion/guards.md`.

## Reduced motion

### CSS

```css
/* Branch the travel, keep the fade */
:root { --motion-travel: 12px; }
@media (prefers-reduced-motion: reduce) { :root { --motion-travel: 0px; } }

/* Reveal: off entirely — resolving to the FINAL state, not the initial one */
@media (prefers-reduced-motion: reduce) {
  .reveal { opacity: 1; transform: none; transition: none; }
}
```

A blanket `* { animation: none !important; transition: none !important }` under `reduce`, or Tailwind's `motion-reduce:transition-none` on everything, is the global off switch the law calls a regression. The theme cross-fade inverts the pattern (`reference/web/motion/presence-and-travel.md`).

### Libraries

```tsx
// Motion
const reduce = useReducedMotion();
transition={reduce ? { duration: <duration.state> } : <spring.snappy>}
whileHover={reduce ? undefined : "hover"}        // undefined registers no listener; "rest" still does
```

```ts
// GSAP
const mm = gsap.matchMedia();
mm.add({ reduce: "(prefers-reduced-motion: reduce)", ok: "(prefers-reduced-motion: no-preference)" }, (ctx) => {
  const { reduce } = ctx.conditions!;
  gsap.from(".sheet", { opacity: 0, y: reduce ? 0 : 12, duration: 0.2, ease: "power3.out" });
});
```

```ts
// React Spring
const reduce = useReducedMotion();
const styles = useSpring({ opacity: open ? 1 : 0, y: open || reduce ? 0 : 12, config: snappy });
```

`MotionConfig reducedMotion="user"` (Motion) drops transforms and keeps opacity, a reasonable floor; `Globals.assign({ skipAnimation: true })` (React Spring) drops everything, the regression. Neither replaces the per-component branch.

A hover lift, where the card hover dial is set to lift, takes `whileHover={reduce ? undefined : "hover"}`: no hover variant at all, rather than a shorter one.

### Imperative APIs

Nothing called from JavaScript reads the media query: `scrollIntoView`, `scrollTo`, `Element.animate`, a GSAP timeline built outside `matchMedia`, a canvas or WebGL loop. Pass the preference in — `scrollIntoView({ behavior: reduce ? "auto" : "smooth" })` — and listen for the query's `change` event if the component lives long.

### Testing

Chrome DevTools: Rendering → Emulate CSS media feature `prefers-reduced-motion`. The OS settings are in `domains/motion/guards.md`.

## Content that starts hidden

A reveal every reader sees:

```css
.reveal { opacity: 0; translate: 0 var(--reveal-travel);
          transition: opacity <duration.overlay> <ease.colour>, translate <duration.overlay> <ease.standard>; }
.reveal[data-in] { opacity: 1; translate: 0 0; }
@media (prefers-reduced-motion: reduce) { .reveal { opacity: 1; translate: none; transition: none; } }
@media print { .reveal { opacity: 1; translate: none; } }
```

```html
<noscript><style>.reveal { opacity: 1 !important; translate: none !important; }</style></noscript>
```

```ts
export function observeReveals(): () => void {
  const els = document.querySelectorAll<HTMLElement>(".reveal:not([data-in])");
  if (typeof IntersectionObserver === "undefined") {
    els.forEach((el) => el.setAttribute("data-in", ""));   // never leave content hidden behind a feature check
    return () => {};
  }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.setAttribute("data-in", "");
      io.unobserve(e.target);                                // one-shot
    }
  }, { threshold: 0, rootMargin: "0px 0px -40px 0px" });
  els.forEach((el) => io.observe(el));
  return () => io.disconnect();
}
// Call again on every client-side navigation, keyed on the path.
```

The guards, in web terms:

| Guard | In code |
|---|---|
| Fires at the first edge, with a margin | `threshold: 0` with a `rootMargin`; `0.1` is unreachable for anything over ten screens tall |
| Marked where the framework doesn't write | `data-in`, not a class: a framework rewrites `class` from its own value on every render, dropping a class added with `classList.add`; attributes it doesn't render, it leaves alone |
| No-observer fallback | The `typeof IntersectionObserver` check |
| No script ran | The `<noscript>` reset |
| Print | The `@media print` rule |
| Client navigation | Re-run `observeReveals` keyed on the path |
| Reduced motion | The `prefers-reduced-motion: reduce` rule |

In Tailwind, a utility applied during a hover is the usual way the leave-only failure in `domains/motion/guards.md` shows. The `<noscript>` reset covers a hydration class or a skeleton as well as a reveal.

## Set pieces

The gate is a blocking inline script in the document head, since the server can't see session storage (`motion.set-pieces-play-once`):

```html
<script>
  (function () {
    try {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;   // beats any replay override
      if (location.hash) return;                        // a deep link is someone asking for that section
      if (sessionStorage.getItem("intro-seen")) return; // once a session
      document.documentElement.dataset.intro = "on";    // CSS shows the overlay at paint
    } catch (e) {}                                      // storage can throw; failing means no set piece
  })();
</script>
```

A set piece recorded as once ever reads and writes `localStorage` in place of `sessionStorage`, under the same `try/catch`.

The component only *ends* it — flips the attribute — and records "seen" in its completion callback (`onAnimationComplete` in Motion), under reduced motion too.

**Branch client-only flags on the transition, never on a rendered style:**

```tsx
variants={{
  shut: { opacity: 0, y: 6 },                                           // constant on both renders
  open: { opacity: 1, y: 0, transition: { duration: reduce ? 0 : firstTime ? <set-piece> : <duration.state> } },
}}
```

A filling CSS animation (`animation-fill-mode: both`) can't be transitioned out of with a plain declaration, because the animation's end state wins; replace the animation to end it.

The skip link is the first focusable element; a `focus` listener on it, and `keydown` and `pointerdown` on the document, end the piece at once.
