# Elevation on the web

How the elevation laws hold in CSS: shadows as custom properties, the dark recipe, edges that survive every user setting, and restoring focus after a dialog. The laws are in `domains/depth/guide.md`; the recipes in platform-neutral terms, in `domains/depth/elevation-recipes.md`.

## A shadow from one offset

The layers of `depth.shadow-is-one-light`, from `Y`, the level's near-ambient offset. The tuck is a negative spread: without it, stock presets look like glows.

```
contact          0  1px   1px   0      α × 0.35
near ambient     0  Y     2Y   −Y/2    α × 0.7
far ambient      0  3Y    4Y   −Y      α            (floating and overlay only)
inset highlight  inset 0 1px 0 white at h            (optional, per preset)
```

Typical `Y`: raised 2px, floating 8px, overlay 16px. At `Y = 8px`, `α = 0.06`:

```css
--elevation-floating:
  inset 0 1px 0 rgb(255 255 255 / 0.5),
  0 1px 1px rgb(0 0 0 / 0.02),
  0 8px 16px -4px rgb(0 0 0 / 0.04),
  0 24px 32px -8px rgb(0 0 0 / 0.06);
```

## Dark theme

The same level, rebuilt: drop layers at the dial's dark peak, the highlight at a sixth.

```css
[data-theme="dark"] {
  --elevation-floating:
    inset 0 1px 0 rgb(255 255 255 / 0.08),
    0 1px 1px rgb(0 0 0 / 0.3),
    0 8px 16px -4px rgb(0 0 0 / 0.4),
    0 24px 32px -8px rgb(0 0 0 / 0.5);   /* editorial's 50% dark peak */
}
```

## Shadows on tinted grounds

The shadow ink from the ground's hue, with relative colour syntax:

```css
--shadow-ink: oklch(from var(--surface-page) 0.25 calc(c * 1.5) h);
--elevation-raised: 0 1px 1px rgb(from var(--shadow-ink) r g b / 0.05),
                    0 2px 4px -1px rgb(from var(--shadow-ink) r g b / 0.08);
```

Without relative colour syntax, pick it by hand and record it under its surface role.

## Edges that survive

The edge of `depth.edge-says-where-it-ends`, at layout's `hairline.object`; a full pixel appears only under `prefers-contrast: more` and `forced-colors`.

**The ring edge** (the edge dial; `domains/depth/elevation-recipes.md`):

```css
:root {
  --elevation-floating:
    0 0 0 var(--hairline-object) var(--border-default),   /* the edge */
    0 1px 1px rgb(0 0 0 / 0.04),
    0 12px 24px -8px rgb(0 0 0 / 0.10);
}
.card, .menu, .dialog {
  border: var(--hairline-object) solid transparent;
  box-shadow: var(--elevation-floating);
}
@media (prefers-contrast: more) {
  .card, .menu, .dialog { border-width: 1px; border-color: var(--text-primary); }   /* a real edge */
}
@media (forced-colors: active) {
  .card, .menu, .dialog { border-width: 1px; }   /* the system paints it CanvasText */
}
```

Why the ring renders as it does, and why half a pixel never carries a contrast boundary, is layout's (`layout.lines-weigh-by-job`).

**An edgeless surface** — `elevation.flat` parted by a surface step alone — carries the law's invisible edge as a transparent border, 1px, because forced colours is where the half pixel swaps up.

**A card animating by transform**, as in a reordering stack, can't change its border without shifting layout. Draw its edge as an outline instead — `outline: var(--hairline-object) solid var(--border-default); outline-offset: calc(var(--hairline-object) * -1)` — which, unlike a `0 0 0` shadow ring, survives forced colours; under `forced-colors` and `prefers-contrast: more` the outline goes to 1px.

## One definition per level

One custom property per level per theme, or one class. Utility arbitrary values add a hazard to copies: spaces become underscores, commas stay unspaced, and a typo yields a class the build silently drops — no shadow, no error.

The theme-varying value stays a runtime custom property, so the utility follows each theme: Tailwind v4 `@theme inline { --shadow-floating: var(--elevation-floating); }`; v3 `boxShadow: { floating: 'var(--elevation-floating)' }`; a JS theme object `shadows.floating: 'var(--elevation-floating)'`.

## Moving shadows

Transitioning `box-shadow` repaints every frame. Across a list or a hovered grid, fade a pseudo-element's opacity instead: `reference/web/depth/fallbacks-and-performance.md`, Moving shadows cost too.

## Closing an overlay

The stored opener of `depth.scrim-means-modal`; without it, focus falls to `<body>`:

```tsx
const opener = useRef<HTMLElement | null>(null);
const openDialog = () => { opener.current = document.activeElement as HTMLElement; setOpen(true); };

<Dialog open={open} onOpenChange={setOpen}
  onCloseAutoFocus={(e) => {                       // or the primitive's equivalent close hook
    e.preventDefault();
    const back = opener.current?.isConnected ? opener.current : fallback();
    back?.focus();
  }}>
```

Opened from a menu item, `document.activeElement` is the item, which leaves with the menu: store the menu's trigger instead. `fallback()` is the law's neighbour-or-heading rule.

## A worked example

**Tally** (`domains/depth/elevation-recipes.md`), its tokens:

```css
:root {
  --elevation-raised:   0 1px 1px rgb(20 20 30 / 0.04), 0 2px 6px -2px rgb(20 20 30 / 0.06);
  --elevation-floating: 0 1px 1px rgb(20 20 30 / 0.05), 0 12px 24px -8px rgb(20 20 30 / 0.10);
  --elevation-overlay:  0 1px 1px rgb(20 20 30 / 0.06), 0 24px 48px -12px rgb(20 20 30 / 0.16);
  --scrim: rgb(20 20 30 / 0.40);
}
[data-theme="dark"] {
  --color-panel:        oklch(0.25 0.01 270);   /* canvas is 0.21; each level +0.04 */
  --color-panel-float:  oklch(0.29 0.01 270);   /* proposed: surface.floating */
  --elevation-floating: 0 1px 1px rgb(0 0 0 / 0.40), 0 12px 24px -8px rgb(0 0 0 / 0.55);
  --scrim: rgb(0 0 0 / 0.60);
}
```
