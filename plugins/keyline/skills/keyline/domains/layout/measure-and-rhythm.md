# Measure and rhythm

The worked method behind `layout.one-reading-measure`, `layout.space-groups` and `layout.sections-show-their-boundaries`: deriving the measure, page structure per preset, spacing at every scale, and how each divider is built. The CSS for each section: `reference/web/layout/measure-and-frame.md` and `reference/web/layout/sections.md`.

## Deriving `measure.reading`

A pixel number chosen before the character count (`layout.one-reading-measure`) is a guess about an unmeasured font. Measure once with the real font and real copy, then keep a unit that follows the font when the family changes (on the web: `reference/web/layout/measure-and-frame.md`). For a fixed width, resolve from the average character width and record both in `DESIGN.md`:

| `type.body` | Average character | 60 characters | 68 characters | 75 characters |
|---|---|---|---|---|
| 15px sans | ≈ 7.5px | 450px | 510px | 560px |
| 16px sans | ≈ 8px | 480px | 545px | 600px |
| 17px serif | ≈ 8.3px | 500px | 565px | 620px |
| 18px sans | ≈ 9px | 540px | 610px | 675px |

These are text widths; add two `gutter`s for the container. A longer line needs more leading for the return sweep — a pairing the type guide tunes against a stable measure.

### Check the narrowest case

The narrowest measure is the smallest supported screen minus two `gutter`s — 360 − 2 × 20 = 320px on an expressive page, 360 − 2 × 16 = 328px in a product. If the longest real `type.title` breaks into four lines there, or a long word overflows, fix the type ladder rather than shrinking the title on phones: a responsive type step usually means one size is too large for the narrowest column (the type guide's responsive sizes dial). The exception is an editorial article title, which takes its one phone step from that dial. A word that can't fit — a long compound, a URL — wraps anywhere rather than widening the page.

## Page structure per preset

### Editorial — one column

Non-text content leaves the one column (the page structure dial) by being placed outside it, never by widening it. An article's cover — image or diagram — may run at `measure.wide` between the head and the body; images inside the body stay at the measure unless marked wide.

### Product — an app shell

A working reader needs navigation, content and detail together, so the page is regions, each sized by the `measure.app` dial; how the content region fills its panel is `layout.fill-the-container`, and prose inside it still keeps `layout.one-reading-measure`. Which shell, what its navigation holds, how its regions collapse and what sits in a page's header bar: `domains/patterns/shell.md`.

**Improving one screen of an existing app keeps its navigation surface.** Moving navigation is a restructure, and an icon rail a feature: neither is done unasked; list them under `## Open issues`.

### Expressive — bands with a measure inside

Sections may run to the window's edge as bands — a colour field, a full-bleed image, a product shot — but the text inside sits at `measure.reading`, or narrower for a short statement. A two-line headline may span the band; the paragraph under it may not. What inside a band caps at the `measure.wide` dial does so because an uncapped three-up grid on a very wide screen becomes three strips.

## Spacing at every scale

One base unit (4px), a role for every job. The values are the layout dials; the ratios must survive. Half-steps (6px, 10px, 14px, 44px) are legitimate when a ratio lands between whole steps; a value used once with no role behind it isn't.

| Relationship | Inner | Outer | Ratio |
|---|---|---|---|
| Inside a dense card: meta line → title, title → details | 6px | 12px | 2:1 |
| Field label → its input, fields in a form | 4–6px | 16px | ≈ 3:1 |
| Board cards → the next lane | 8px between cards | 12px between lanes | 1.5:1, allowed because the lane's own edge holds the group |

Ratios cluster between 2:1 and 4:1. A form or a screen called cluttered (`layout.space-groups`) is checked against this table — padding inside a card (12px on a dense board), tiers within it, gaps between peers — before anything else is touched.

## Section rhythm

The divider table in `layout.sections-show-their-boundaries` picks each boundary's device; this is how each is built.

- **Peer sections of a working page** — the line in `border.divider`, reaching the panel's edges while the content keeps its gutter. `space.section` either side of it is also the gap above the next section's heading (the layout guide's heading pair note).
- **A change of subject in a reading column** — the rule's space is asymmetric (`layout.space-groups`); the first section takes none.
- **A settings group** — the divider table's panel row: its padding at `space.group` and `space.group` between panels; its frame and dividers, `layout.lines-weigh-by-job`; its shadow, the section panel framing dial.
- **A band** — a logo strip, a stat band — keeps the edges that mark it as a band.

In prose, a short closing block that reads as a coda follows on without a rule; ruling it off promotes it to a peer. **Decide the kind of each boundary in the layout code beside the sections**, so it applies to whichever subset is present, and never expose it as a setting: someone will switch every rule on, or every rule off.

## Page padding and chrome clearance

- **Top space signals a document.** Editorial pages, and expressive ones without a hero, start well below the top edge; product content starts close under the page's header bar, which already framed it (the page top space dial).
- **Fixed chrome reserves its own clearance**, checked template by template (`layout.rails-share-the-frame`). A page ending in a footer can rely on the footer's padding. A short index without one is the layout bug that most often survives review, because the test page is always a long one.
