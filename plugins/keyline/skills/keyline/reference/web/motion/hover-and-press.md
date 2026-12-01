# Hover and press on the web

The CSS and component code behind the hover laws (`motion.hover-keeps-layout`, `motion.hover-fades-both-ways`, `motion.hover-reaches-every-input`), press feedback, filled icons and live indicators. The platform-neutral patterns are in `domains/motion/patterns.md`, under the same headings. Code uses role placeholders (`<duration.state>`) and generic custom properties; swap in the names `DESIGN.md` maps them to.

## The pointer gate

Every hover style, decoration included, sits inside one gate:

```css
@media (hover: hover) and (pointer: fine) {
  .row:hover { background-color: var(--surface-hover); }
}
```

Both conditions, together: `any-hover` is too permissive for a touchscreen laptop, and `hover: hover` alone lets some touch browsers fire hover on tap and leave it stuck. In Tailwind v4, the `hover:` variant already applies only under `(hover: hover)`; add `pointer: fine` with a custom variant. Focus reaches whatever the gate hides through `:focus-visible` and `:focus-within` (`motion.hover-reaches-every-input`).

## Hover on a card

A wash, with the leave on the resting rule and the arrival on the hovered one, so each direction takes its own time:

```css
.card       { transition: background-color <hover out> <ease.colour>; }   /* the leave */
@media (hover: hover) and (pointer: fine) {
  .card:hover { background-color: var(--surface-hover); transition-duration: <hover in>; }
}
```

**Name only the properties that change** — `transition: background-color, border-color`, never `transition: all` (`motion.animate-without-reflow`). An edge that appears on hover is a `border-color` change on a border that was there at rest, transparent, never a `border-width` change. Under the card hover dial's wash setting, no `transform` or `box-shadow` changes on hover. A table row or list item is the same pair of rules at the row hover timing dial's values.

## The shared highlight

The gliding option of the hover indicator dial:

```tsx
// Motion. The same shape works with GSAP quickTo or React Spring's useSpring.
const [hover, setHover] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
const enter = (el: HTMLElement) =>
  setHover({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight });

<ul className="group-shell" onPointerLeave={() => setHover(null)}>  {/* position: relative; isolation: isolate */}
  <m.div
    aria-hidden
    className="highlight"                                       /* absolute; z-index: -1; pointer-events: none */
    initial={false}
    animate={hover ? { x: hover.x, y: hover.y, width: hover.w, height: hover.h, opacity: 1 } : { opacity: 0 }}
    transition={reduce ? { duration: <duration.state> } : { ...<spring.snappy>, opacity: { duration: <duration.micro> } }}
  />
  {items.map((it) => (
    <a key={it.id} onPointerEnter={(e) => enter(e.currentTarget)} onFocus={(e) => enter(e.currentTarget)} … />
  ))}
</ul>
```

The six details from the pattern, in code:

- **`initial={false}`** (outside Motion, set the first position with no transition), or the highlight flies in from the corner on first paint.
- **Offsets, not `getBoundingClientRect()`.** `offsetLeft` / `offsetTop` are relative to the positioned parent the highlight lives in; viewport rectangles need subtraction and break if the page scrolls between measure and render.
- **`isolation: isolate` on the group, `z-index: -1` on the highlight**: behind the items but inside the group's stacking context, so it can't drop behind the group's own surface.
- **`pointer-events: none`** on the highlight.
- **`onFocus` alongside `onPointerEnter`.**
- **`onPointerLeave` on the group, not the items.**

The highlight marks only the hovered item and fades out on leave; the current item's mark stays put (`color.one-current-item`).

A tooltip rides the same state on one axis: an outer element animates `x` to the item's centre; an inner one is statically `translate: -50% 0`. A plain coordinate animates cleanly; `calc(centre - 50%)` asks the library to interpolate mixed units.

## Hover intent

```ts
const closeSoon = () => {
  clearTimeout(timer.current);
  timer.current = window.setTimeout(() => setOpen(false), <hover close grace>);
};
const cancelClose = () => clearTimeout(timer.current);
useEffect(() => () => clearTimeout(timer.current), []);   // unmount
useEffect(() => setOpen(false), [pathname]);              // navigation
```

Bind `closeSoon` to leaving the trigger *and* the panel, `cancelClose` to entering either; the two effects are the unmount and navigation resets `motion.hover-reaches-every-input` asks for. A bridge, where the hover close grace dial takes one, is padding on the wrapper spanning the visual gap.

## Press

`transform: scale(<press>)` on `:active`, `transition-duration: 0` in and `duration.state` back out, driven from `pointerdown`, not `click` — `click` fires on release. The form, the `surface.pressed` step and a wide control's press included, is the press feedback dial; a 1px nudge is a `translate`.

## Fill means chosen

The filled state is a second layer over the outline, at the same coordinates, cross-fading in place:

```css
.icon .fill   { opacity: 0; transition: opacity <duration.state> <ease.colour>; }
.icon .detail { opacity: 1; transition: opacity <duration.state> <ease.colour>; }  /* interior lines a solid shape swallows */
.is-current .icon .fill   { opacity: 1; }
.is-current .icon .detail { opacity: 0; }
@media (prefers-reduced-motion: reduce) { .icon .fill, .icon .detail { transition: none; } }
```

Whether hover also fills the glyph follows the type guide's icon state dial; when it does, add `.item:hover` to both selectors inside the pointer gate. Where the solid shape would swallow an interior line, knock it out with a mask rather than deleting it: the silhouette in white (fill and stroke, matching the outline exactly), the interior lines in black at the outline's stroke width.

## Live indicators

For `motion.paused-means-still`, and the morph into the action that the agents pattern describes:

```css
.live .bars span  { animation: level 900ms <ease.standard> infinite alternate; }
.live[data-paused] .bars span { animation: none; transform: scaleY(0.25); }   /* settle low, don't freeze mid-peak */
.live .stop, .live .bars { transition: opacity <duration.state> <ease.colour>; }
.live .stop { opacity: 0; }
.live:is(:hover, :focus-visible) .stop  { opacity: 1; }
.live:is(:hover, :focus-visible) .bars  { opacity: 0; }
@media (prefers-reduced-motion: reduce) { .live .bars span { animation: none; } }
```

Bars and stop square share one box and cross-fade, so the control never moves under the pointer (`motion.hover-keeps-layout`); the button's accessible name is the action throughout ("Stop recording"), because on touch nothing hovers and the tap is the stop.
