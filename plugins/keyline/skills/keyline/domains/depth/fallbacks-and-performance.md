# Fallbacks and performance

Every material ships four more paths — no support, less transparency, more contrast, forced colours — and opaque surfaces need only the last, or the last two where their edge is a shadow ring (`depth.material-has-an-opaque-path`, `depth.edge-says-where-it-ends`). A cost model sets the budget. On the web, the fallback block in order, the prefix and the profiling tools: `reference/web/depth/fallbacks-and-performance.md`.

## The paths

| Path | Taken when | Surface | Blur | Edge |
|---|---|---|---|---|
| Opaque baseline | The platform can't draw the material — and first, as the default | An existing opaque surface | None | The level's |
| Less transparency | The reader turned transparency down | The same opaque surface | None | The level's |
| More contrast | The reader asked for more contrast | Unchanged | Unchanged | Promoted to `text.primary`, a full line |
| Forced colours | The system replaces every colour | The system's | — | The only boundary left, painted in the system's text colour |

The preferences come after the theme rules (`depth.material-has-an-opaque-path`), or a theme wins over the reader's setting in one theme only.

## Less transparency: both halves

Both halves are `depth.material-has-an-opaque-path`'s. The opaque surface also makes text contrast computable and true for the readers most likely to need it. Test with the operating system's own setting — macOS *Reduce transparency*, Windows *Transparency effects* off, iOS and Android's equivalents — not only an emulation.

**The fallback is an existing surface, chosen per material:** chrome falls back to `surface.raised` and still reads as raised; a decorative soften-tier surface, whose whole purpose was translucency, to `surface.page`.

## More contrast

A faint `border.layered` goes first, promoted as the table says: high contrast is about boundaries and text, not the material. A ring edge drawn inside the shadow goes the same way, swapped for a real edge.

## Forced colours

System colours replace backgrounds and borders, and every shadow goes, leaving only the edge (`depth.edge-says-where-it-ends`), painted in the system's text colour. Text painted by clipping a gradient can render as nothing, which is why a sheen restores its text when it ends. Leave the system's colours alone unless a component is broken without them; the reader chose them.

## The prefix and the pipeline

Checking what ships is `depth.material-has-an-opaque-path`'s. On the web, the `-webkit-backdrop-filter` prefix and the pipelines that drop the standard property: `reference/web/depth/fallbacks-and-performance.md`, The prefix and the pipeline.

## The cost model

A translucent surface is redrawn from its backdrop every frame that backdrop changes: the platform paints what is behind, copies the region, blurs it and composites. So:

- **Cost scales with area**: one surface over the whole window costs far more than five small ones of the same total perimeter.
- **It re-runs whenever the backdrop changes** — every scroll frame for chrome over a scrolling page, the common case — and can't be cached while the backdrop moves.
- **Radius matters less than you'd think.** Implementations downsample before blurring, so trimming the blur buys little; reduce area and count.
- **A hidden surface may still pay** until it is removed: a closed menu leaves, it doesn't fade to nothing and stay.

A blurred scrim, the one material over the whole window the scrim blur dial allows, is affordable because the page behind a modal doesn't scroll, so it settles after the open transition. Fade its opacity, never its radius.

## The budget

*Was depth law 16.*

Translucency has a budget, counted in area: a count of surfaces on screen at once and a ceiling on their size, per preset (the translucent surfaces dial). Count what is on screen at once, not what exists — a header, a dock and one open menu are three. Video and animation are off limits (`depth.translucency-is-earned`), and blur radius never animates.

## Measuring

Record a scroll over a long page of images and look for long paint and composite work, not scripting; watch the translucent surface repaint its whole area every scroll frame. Test on the slowest supported device — desktop GPUs hide this, mid-range phones don't — and watch for dropped frames during scroll.
