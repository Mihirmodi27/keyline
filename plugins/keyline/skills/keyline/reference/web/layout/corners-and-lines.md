# Corners and lines on the web

The CSS behind `layout.one-corner-character` and `layout.lines-weigh-by-job`: radius tokens that keep their nesting, the squircle corner, and hairlines that render. The method is `domains/layout/radius-lines-and-layers.md`.

## Radius tokens that keep their nesting

The subtraction in the token (`domains/layout/radius-lines-and-layers.md`):

```css
:root {
  --radius-container: 16px;
  --container-pad: 4px;
  --radius-control: calc(var(--radius-container) - var(--container-pad)); /* 12px */
}
```

A flush child at zero gap can be clipped by the parent's `overflow: hidden` rather than given the radius; an animated child inside a clipping parent can lose the parent's radius in some engines, so shape the child itself.

## Corner shape

```css
*, *::before, *::after { corner-shape: superellipse(1.5); }
.pill, .avatar, .dot { corner-shape: round; } /* full radii: a squircle here just swells */
```

`superellipse(k)` uses the exponent 2^k: 1 is an ordinary round corner, 2 a full squircle, 1.5 about halfway. Unsupported browsers draw normal rounding at the same `border-radius`.

## Half a pixel, drawn as a border

A `0.5px` border is one device pixel on a 2× screen and rounds up to a full pixel on 1×: browsers snap any border width between 0 and 1 device pixel up to one. A box half a pixel tall with a background gets no such snapping — on 1× it antialiases to a faint smear or nothing. So every hairline is a border, including a divider between rows.

```css
:root { --hairline: 0.5px; }
.row + .row { border-block-start: var(--hairline) solid var(--border-divider); }
```

A `box-shadow` ring doesn't snap either, and under `prefers-contrast: more` the hairline token swaps to `1px`; both are depth's (`depth.edge-says-where-it-ends`).

## A vertical divider

A border too:

```css
.divider-v { block-size: 24px; align-self: center; border-inline-start: var(--hairline-chrome) solid var(--border-divider); }
```

## Two resets that cause visible bugs

- An `<hr>` carries a UA border: give it `border: 0` before a `background` and `block-size`, or it draws the browser's line and yours a few pixels apart.
- A divider that is rhythm rather than structure gets `aria-hidden="true"`; an `<hr>` announces itself as a separator.
