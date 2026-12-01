# Scroll and performance

Glass's values for the scroll and compositor rules. The scroll shape, hysteresis, scroll spies and what to animate are `motion.scroll-work-once-a-frame` and `motion.animate-without-reflow` and `domains/motion/performance.md`, the touch gate `layout.fork-on-interaction-not-arrangement`; the React hooks are in `glass/motion/assets/useScrollTick.ts`.

## The dock

The dock (`useCollapseOnScroll`) collapses on scroll-down with the domain's dead zone — 6px of intent either way, always expanded within 24px of the top and at `scrollHeight - 2`.

## Scroll spy

The spy is `useActiveSection`. Its reading line sits 120px below the viewport top (`READING_LINE = 120`), with the bottom clamp.

### Matching `scroll-mt`

```tsx
const ANCHOR = "scroll-mt-28";   // 112px — matched to READING_LINE = 120
```

Every heading carries `scroll-mt-28`, so a jump lands it 112px below the viewport top, just above the 120px line.

Deep links scroll with `scrollIntoView({ behavior: reduce ? "auto" : "smooth" })` and set the hash with `history.replaceState` (`domains/motion/performance.md`, scroll spies).

## The dock's collapse

The dock's icon row collapses on `grid-template-columns` `1fr` ↔ `0fr`, 300ms on the house curve, with `min-w-0 overflow-hidden` on the child (the technique: `domains/motion/performance.md`, what to animate). The menu's wrapper/surface split is §3 of `glass/depth/guide.md`.

## Timers

The hover-intent timer is `closeTimer`, cleared on unmount and reset on `pathname` (`motion.hover-reaches-every-input`, `domains/motion/patterns.md`).
