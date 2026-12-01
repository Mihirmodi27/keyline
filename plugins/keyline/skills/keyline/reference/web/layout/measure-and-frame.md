# Measure and frame on the web

The CSS behind `layout.one-reading-measure`, `layout.rails-share-the-frame`, `layout.fills-hang-past-the-text` and the column grid dial: the measure in `ch`, rails anchored to a frame, sticky panels, viewport units, expressive bands and the grid. The laws are in `domains/layout/guide.md`; the method in `domains/layout/measure-and-rhythm.md`.

## The measure in `ch`

```css
:root {
  --measure-reading: 60ch;   /* ≈ 70 characters */
}
.prose { max-width: var(--measure-reading); margin-inline: auto; overflow-wrap: anywhere; }
```

`ch` is the advance of the digit zero, which runs 10–20% wider than an average lowercase letter in most text faces, so `60ch` usually holds about 70 real characters; it is the unit that follows the font (`domains/layout/measure-and-rhythm.md`). `overflow-wrap: anywhere` does the narrowest case's wrapping.

## Rails on the frame

For `layout.rails-share-the-frame`:

```css
.frame { position: relative; max-width: var(--measure-frame); margin-inline: auto; }
.frame > .rail {
  position: absolute; inset-block: 0; inset-inline-start: var(--gutter);
  width: var(--measure-rail);
}
.rail > .rail-inner {
  position: sticky; top: var(--rail-top);
  max-height: calc(100dvh - var(--rail-top) - var(--space-section));
  overflow-y: auto;
}
```

The absolute wrapper spans the section so the sticky child has a track, and keeps the column centred, where a flex row would push it off. The sticky panel's cap is in `dvh`, because `vh` ignores mobile browser chrome. Below `bp.rail` the rail renders as an in-flow `<details>` above the content (`reference/web/layout/adaptive.md`).

**Fixed chrome clearance** (`layout.rails-share-the-frame`) is `padding-bottom` on the page's last container.

## Viewport units

| Unit | Means | Use |
|---|---|---|
| `dvh` | The visible height, tracking mobile browser chrome | The default for anything sized to the viewport |
| `svh` | The height with chrome fully shown | A hero that must never be cut off |
| `lvh` | The height with chrome fully hidden | Rarely — a background that must always cover |
| `vh` | Equal to `lvh` on most mobile browsers | Avoid; a `100vh` element's bottom sits under the address bar |

## A row fill that hangs

For `layout.fills-hang-past-the-text`, with the hang dial as `--row-hang`:

```css
.row { margin-inline: calc(var(--row-hang) * -1); padding-inline: var(--row-hang); border-radius: var(--radius-control); }
```

The container keeps at least `--row-hang` of padding, or `overflow: hidden` on it clips the fill.

## Expressive bands

```css
.band { padding-block: var(--space-section); }
.band > .text { max-width: var(--measure-reading); margin-inline: auto; padding-inline: var(--gutter); }
```

## The column grid

```css
.grid { display: grid; grid-template-columns: repeat(var(--grid-columns), minmax(0, 1fr)); gap: var(--space-column); }
@container panel (min-width: 600px) { .grid { --grid-columns: 8; --space-column: 24px; } }
@container panel (min-width: 905px) { .grid { --grid-columns: 12; } }
```

In a product shell the queries are on the content panel's container (`reference/web/layout/adaptive.md`); on an expressive page, on the window. Past the widest step, the column grid note applies.
