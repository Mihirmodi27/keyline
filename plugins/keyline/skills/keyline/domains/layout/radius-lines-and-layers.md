# Radius, lines and layers

The worked method behind `layout.one-corner-character`, `layout.lines-weigh-by-job` and `layout.layers-order-by-permanence`. On the web — tokens, corner shape, half-pixel borders, the catcher pair and stacking: `reference/web/layout/corners-and-lines.md` and `reference/web/layout/layers.md`.

## The nesting rule, worked through

Which corners the rule binds, and what the rest take, is `layout.one-corner-character`. On a 16 / 12 / 8 / 6px ladder:

| Nesting | Outer | Gap | Inner | Note |
|---|---|---|---|---|
| A container holding icon buttons | 16px | 4px | 12px | |
| An icon button holding an avatar | 12px | 2px inset | 10px | |
| A sheet holding text rows | 16px | 6px | 10px → snap up to 12px | 2px on a 44px row is invisible |
| A search input holding a chip | 8px | 3px | 5px → snap up to 6px | |
| A card with a flush image | 12px | 0 | 12px, clipped to the card | Zero gap, same radius |
| A padded card holding a thumbnail | 12px | 16px | `radius.control` for a 40px thumbnail | Inset past the outer radius: not concentric, sized by the ladder |
| A search field holding a key hint | 8px | 8px | `radius.small` | Not concentric; square would read as a different system |

**Snap up within 2px, follow exactly beyond that.** The ladder is worth more than 1–2px of exactness, which below about 8px the eye barely resolves; a mismatch of 4px or more is what people notice without naming. A snap goes to the nearest step at or above the derived value, never below: corners never shrink. Where no step sits within 2px above, keep the derived value.

Derive the ladder from the nestings, and write the subtraction into the token rather than its result, so a later padding change — the usual way a correct nesting quietly breaks — can't break it.

## Ladders per preset

The values, and why product matches editorial, are the layout guide's radius ladder dial and its note. How radius grows with size, and what takes a pill, is `layout.one-corner-character`.

## Corner shape

A superellipse — a squircle — eases curvature into the straight edge where a quarter-circle stops dead, drawing a better corner at the same radius. A light one, about halfway between a circle and a full squircle, is craft rather than effect; which shape each preset takes is the corner shape dial. Where a platform can't draw it, the ordinary round corner at the same radius stands in, so nothing may depend on it.

## Line weights by job

The jobs are `layout.lines-weigh-by-job`; the weights per preset are the line weight dial.

The three things `layout.lines-weigh-by-job` keeps off the hairline, and why:

- **Focus rings**, on `rule.emphasis`: a hairline ring is too faint to find.
- **High-contrast modes**, whose whole job is a real edge: the hairline token swaps to a full pixel there rather than each component guessing. The swap is depth's (`depth.edge-says-where-it-ends`).
- **Deliberate thick marks** — the current tab's underline, a quote or note bar.

A vertical divider spanning the content: a 24px line in a 40px row, centred.

### A frame matches what it frames

`layout.lines-weigh-by-job` draws a frame and its dividers as one — a table, a grouped list, a settings panel — because readers see them as one grid. What breaking it looks like: a full-pixel frame round half-pixel row rules looks like a border drawn on afterwards; a header rule inset under a frame drawn edge to edge looks misaligned. A divider that is rhythm rather than structure is hidden from assistive technology.

## The layer ladder

The rungs are the table in `layout.layers-order-by-permanence`, their values the layer ladder dial; every preset shares them.

A stacked modal — a confirm over a dialog — needs no new rung: drawn later at the same root (`layout.layers-order-by-permanence`), it stacks by order. Inside a card, a menu not rendered at the root is trapped by whatever contains it, whatever its number.

**The catcher pair** is the law's. A content popover sits below the navigation's catcher and so can't borrow it, which is why it renders its own; the two stack by order.

**A lift on hover needs one on focus.** An item raised to `z.raised` on hover, so its neighbour doesn't clip its shadow, needs the same raise when it or something inside it has keyboard focus, or keyboard focus shows it clipped.
