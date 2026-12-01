# Fallbacks and performance on the web

How `depth.material-has-an-opaque-path` and the translucency budget hold in CSS: the fallback block in order, the prefix, and what a `backdrop-filter` costs. The paths in platform-neutral terms are in `domains/depth/fallbacks-and-performance.md`.

## The order

*Was depth law 15.*

Each material ships an opaque baseline, then the material inside `@supports`, then its `prefers-reduced-transparency`, `prefers-contrast: more` and `forced-colors` rules — after every theme block that sets the same properties. The fallbacks re-declare the theme blocks' properties at the same specificity, so source order decides.

```css
/* 1. Theme blocks — tints and shadows per theme (tint colours: the colour guide) */
:root                { --chrome-tint: rgb(245 245 247 / 0.76); }
[data-theme="dark"]  { --chrome-tint: rgb(34 34 38 / 0.76); }

/* 2. Opaque baseline — the default, and so the tested path */
.material-chrome {
  background: var(--surface-raised);
  border: var(--hairline-object) solid var(--border-layered);
}

/* 3. The material, as an enhancement */
@supports (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)) {
  .material-chrome {
    background: var(--chrome-tint);
    backdrop-filter: blur(20px) saturate(1.7);
  }
}

/* 4. Preferences — after everything above */
@media (prefers-reduced-transparency: reduce) {
  :root, [data-theme="dark"] { --chrome-tint: var(--surface-raised); }
  .material-chrome { backdrop-filter: none; }
}
@media (prefers-contrast: more) {
  .material-chrome { border-width: 1px; border-color: var(--text-primary); }
}
@media (forced-colors: active) {
  .material-chrome { border-width: 1px; border-color: CanvasText; }
}
```

The edge's swap to 1px: `reference/web/depth/elevation.md`, Edges that survive.

**The reduced-transparency block names every selector that set the tint**: if the dark theme is `:root[data-theme="dark"]`, so is the fallback, or it wins in light only.

## Reduced transparency

Both halves are block 4 above. Besides the operating-system settings, the browser's rendering emulation of `prefers-reduced-transparency` tests it.

## Increased contrast

Under `prefers-contrast: more`, the promotion is a 1px border, for a ring edge too.

## Forced colours

Under `forced-colors: active`, the edge left is painted as `CanvasText`; on an edgeless surface it is `1px solid transparent`. **`background-clip: text` with transparent text** can render as nothing, which is why a sheen removes its class when it ends.

Leave `forced-color-adjust: none` alone unless a component is broken without it; the user chose their colours.

## The prefix and the pipeline

Safari still needs `-webkit-backdrop-filter`; hand-writing it depends on the pipeline.

- **Pipeline prefixes for you** (Lightning CSS — which Tailwind v4 uses — or Autoprefixer, with targets including Safari): write only `backdrop-filter`. Lightning CSS treats a hand-written `-webkit-` line beside the standard one as a duplicate and keeps the last, shipping the prefix alone: Firefox ignores it and loses every blur, invisibly in Chrome and Safari.
- **No prefixing step:** write both, standard property last.

The Glass preset's hand-written prefix did this on its live site. Verify the built output:

```sh
# the rule as shipped — both properties must appear
grep -o '\.material-chrome{[^}]*}' dist/**/*.css
```

Or in Firefox, `getComputedStyle(el).backdropFilter` on a filtered element: `"none"` means the standard property didn't ship.

## The cost model

*Was depth law 16, in part.*

The model is `domains/depth/fallbacks-and-performance.md`'s. In a browser, a layer of its own doesn't help, and trimming 20px to 12px buys little.

| Avoid | Why |
|---|---|
| Full-viewport translucent surfaces | Worst case of an area-proportional cost |
| A translucent surface per list row or card | Multiplies passes by row count |
| Animating the blur radius | A fresh pass at a new radius every frame |
| Translucency over video, canvas or animation | Re-filters every backdrop frame, even when nothing in front moves |
| Closed menus at `opacity: 0` or `visibility: hidden` | Still pay; visibility is decided after filtering. Unmount, or `display: none` |
| A filter over a flat single-colour backdrop | Pays a pass to produce a plain tint |
| `will-change: backdrop-filter` | Hints an unwanted animation; may force a needless layer |

`contain: paint` on the filtered surface sometimes helps; measure before and after.

## Measuring

- **Performance panel**, recording a scroll over a long page of images: filters show as long paint and composite blocks, not scripting.
- **Paint flashing**, to see a filtered surface repaint its whole area every scroll frame.
- **Layers panel**, to confirm you haven't made dozens of composited layers.

## Moving shadows cost too

Transitioning `box-shadow` repaints every frame: fine on one card, but across a long list or a hovered grid, fade a pseudo-element's opacity, which the compositor handles:

```css
.card { position: relative; box-shadow: var(--elevation-raised); }
.card::after {
  content: ""; position: absolute; inset: 0; border-radius: inherit;
  box-shadow: var(--elevation-raised-hover);
  opacity: 0; transition: opacity <duration.state> <ease.standard>;
  pointer-events: none;
}
.card:hover::after { opacity: 1; }
```

## Checklist

- [ ] A ring edge becomes a real 1px border under `prefers-contrast: more`; an edgeless surface carries `1px solid transparent` for `forced-colors`.
- [ ] Opaque baseline, then `@supports`, then the preference blocks, after every theme block.
- [ ] Compiled CSS has both `backdrop-filter` and `-webkit-backdrop-filter`.
- [ ] Closed filtered surfaces unmount; no animated blur; nothing filtered over video.
