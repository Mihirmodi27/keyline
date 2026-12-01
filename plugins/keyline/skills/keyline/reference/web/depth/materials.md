# Translucent materials on the web

How the translucency laws hold in CSS: the filter, the moving wrapper and the translucent surface, gradient strokes, glows and sheens. The laws are in `domains/depth/guide.md`; tiers, the tint and the compositing arithmetic, in `domains/depth/translucent-materials.md`. Fallbacks and cost: `reference/web/depth/fallbacks-and-performance.md`.

## The filter

Blur, then the saturation correction (`depth.material-follows-the-backdrop`), in that order:

```css
backdrop-filter: blur(20px) saturate(1.7);
```

The tint is the element's own `background`, a runtime custom property from the colour guide.

## Over still art

The soften tier on an `expressive` brand surface over still art, with its opaque baseline first and both halves of reduced transparency:

```css
.pocket { background: var(--surface-page); }                     /* opaque baseline */
@supports (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)) {
  .pocket {
    background: linear-gradient(180deg, var(--pocket-tint-top), var(--pocket-tint-bottom));
    backdrop-filter: blur(8px) saturate(1.4);
    box-shadow: inset 0 1px 0 var(--pocket-catch);              /* catch light on the top edge */
  }
}
@media (prefers-reduced-transparency: reduce) {
  .pocket { background: var(--surface-page); backdrop-filter: none; }
}
```

## The wrapper and the surface

*Was depth law 9, in part.*

A `transform`, `filter`, `perspective`, `contain: paint` or `will-change: transform` on an element or any ancestor changes what `backdrop-filter` samples in its subtree — on an animating wrapper, every frame (`depth.translucency-keeps-contrast`). Animate one element, filter another:

```html
<div class="menu-motion">                 <!-- animates scale and translate; no filter -->
  <ul class="material-defensive …">        <!-- filters; never transformed -->
```

Failing that, thicken the tint to the defensive tier for the whole animation.

The same properties make an ancestor the containing block for `position: fixed` descendants, trapping a full-bleed overlay in a transformed strip. When a filtered or fixed element misbehaves, walk the ancestors for all five first. Depth owns these mechanics; the motion guide's moving wrapper points here.

## Gradient strokes

An edge that changes colour down its height, with no wrapper and no mask, at `hairline.object`:

```css
.stroke-panel {
  border: var(--hairline-object) solid transparent;
  background-image:
    linear-gradient(var(--panel-fill-top), var(--panel-fill-bottom)),   /* fill */
    linear-gradient(180deg,                                             /* stroke */
      var(--panel-edge-top) 0px,
      var(--panel-edge-mid) 120px,
      var(--panel-edge-bottom) 240px);
  background-origin: border-box;
  background-clip: padding-box, border-box;
}
```

The fill clips to `padding-box`, the stroke to `border-box`, and `background-origin: border-box` sizes both to the border box; without it the stroke is sized to the padding box but clipped to the border box, and every side shows the wrong end of the ramp. Pixel stops because the panel resizes: percentages re-fit every frame, so a closed bar runs the whole sweep in its own height and shimmers as it grows.

## Glows

```css
--panel-glow:
  0 1px 2px rgb(from var(--panel-ink) r g b / 0.05),        /* contact */
  -10px 0 20px -18px rgb(from var(--panel-hue) r g b / 0.38), /* left */
  10px 0 20px -18px rgb(from var(--panel-hue) r g b / 0.38),  /* right */
  0 10px 24px -16px rgb(from var(--panel-hue) r g b / 0.30);  /* below */
```

Heavy negative spread keeps each cast tucked. A glow reporting state holds for `:hover, [data-open="true"]`.

## Sheens

```css
.sheen {
  background-image: linear-gradient(100deg, var(--label) 40%, var(--label-hi) 50%, var(--label) 60%);
  background-size: 250% 100%;
  background-clip: text;
  color: transparent;
  animation: sheen 700ms <ease.standard> both;   /* once — never infinite */
}
@media (prefers-reduced-motion: reduce) {
  .sheen { animation: none; background-image: none; color: var(--label); }
}
```

Remove the class on `animationend` so the label returns to painted text; `background-clip: text` with transparent text left in place breaks selection highlighting and forced colours.

## Checklist

- [ ] Animating wrapper and filtered surface are separate elements, or the tint is defensive.
- [ ] Every `backdrop-filter` blur carries a `saturate()` after it.
- [ ] Sheens run once and drop their class on `animationend`.
