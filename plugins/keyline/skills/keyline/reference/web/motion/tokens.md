# Motion tokens, curves and springs on the web

How the motion ladder becomes code on the web: the ladder as tokens, the curves in CSS and the libraries, real springs, which tool drives what, and keeping the motion code small. The laws are in `domains/motion/guide.md`; the reasoning behind each value in `domains/motion/ladder-and-curves.md`.

## Which tool drives what

For `motion.retargets-from-where-it-is`:

- **Real springs from a motion library** (Motion, React Spring) drive every entrance the preset puts on a spring, and anything that re-targets, is dragged or thrown, or can be interrupted before it lands. A spring keeps the velocity it has when its target changes; nothing in CSS does.
- **CSS `linear()` approximations of a spring aren't used.** `linear()` can sample a spring's curve, but the samples are a fixed track: interrupted, it restarts from a standstill, which is the stutter the spring was for, and its settle time can't follow the distance.
- **CSS transitions handle the rest:** hover, colour, simple tweens — including a tween entrance where the preset has no spring for it, as `product`'s panels — and the exits a library times (a library keeping an element mounted for its exit runs that exit as a flat tween, not a spring).

Reach for the library when something re-targets, is dragged, is interrupted, enters on a spring, or must exit after it unmounts; everything else needs none.

## Curves

| | CSS | Motion | GSAP |
|---|---|---|---|
| A bezier | `cubic-bezier(a, b, c, d)` | `ease: [a, b, c, d]` | `CustomEase.create("standard", "a,b,c,d")` |
| `ease-in` | `ease-in` | `"easeIn"` | `"power1.in"` |
| `ease-out` | `ease-out` | `"easeOut"` | `"power1.out"` |

React Spring is physics-only; use a spring config, or its `easings` with a `duration` for the colour track.

## Springs

Motion takes either vocabulary (`bounce` + `duration`, or `stiffness` + `damping` + `mass`); React Spring takes `tension` / `friction` / `mass`. The springs dial gives each spring in both.

```ts
// Motion
const snappy = { type: "spring", bounce: <bounce>, duration: <settle> };   // the springs dial
// Opacity always split out as its own short tween
transition={{ ...<spring.snappy>, opacity: { duration: <duration.micro>, ease: <ease.colour> } }}
// React Spring
const snappy = { tension: <stiffness>, friction: <damping> };
// GSAP has no spring solver. To re-target, gsap.quickTo(el, "x", { duration: <settle>, ease: "power3.out" })
// continues from the current value; in GSAP the opacity is a separate tween beside the move.
```

## The ladder as tokens

A fictional bookkeeping app on `product`, with its marketing routes `app/(site)/**` on `expressive`. The app's tokens, in its existing `--motion-*` style:

```css
:root {
  --motion-micro: 80ms;     /* duration.micro   — row opacity on hover */
  --motion-state: 100ms;    /* duration.state   — cell colour, icon swaps */
  --motion-popover: 150ms;  /* duration.popover — menus, date picker */
  --motion-overlay: 200ms;  /* duration.overlay — inspector panel, sheets, the page fade */
  --motion-theme: 250ms;    /* duration.theme */
  --motion-exit: 100ms;     /* exit, menus and popovers — ease-in, flat */
  --motion-exit-panel: 130ms; /* exit, the inspector panel, sheets and dialogs */
  --motion-ease: cubic-bezier(0.2, 0, 0, 1);  /* ease.standard */
  --motion-ease-colour: ease-out;              /* ease.colour */
  --motion-travel: 12px;    /* a sheet's slide as it fades in */
}
@media (prefers-reduced-motion: reduce) {
  :root { --motion-travel: 0px; }  /* still fades, no longer slides */
}
```

In Tailwind v4, `--ease-*` in `@theme` generates `ease-*` utilities; durations have no theme namespace, so use `duration-(--motion-state)`. A v3 config extends `transitionDuration` and `transitionTimingFunction`; a JS theme object carries `motion.duration.state` and `motion.spring.snappy` beside its colours.

## Keeping the motion code small

- **Motion:** `LazyMotion` with `domAnimation` and the `m` component; `strict` makes a stray full `motion.*` import a build error. Scope a `domMax` island to the one component that needs layout animations or drag: under `domAnimation`, `drag` is silently inert.
- **GSAP:** register only the plugins in use; import `Flip` or `ScrollTrigger` where they're used, not in a global setup file.
- **React Spring:** import from `@react-spring/web` only.
