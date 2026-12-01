# Ladders, per preset

Worked ladders for the three adaptable presets, and how to extend or cut one. The numbers assume an ordinary x-height; move them for your family, and record the move.

## Against modular scales

A modular scale from a 14px base at 1.25× gives 14, 17.5, 21.9, 27.3: the failure `type.sizes-belong-to-roles` describes, plus fractions that render differently from engine to engine. A ratio can sanity-check *gaps* — a heading under about 1.15× the body relies on weight alone — but never produces sizes (`type.sizes-belong-to-roles`).

## Editorial

Body 17px, an article's title well above it so the piece visibly starts, and everything inside the article close to the body, so the reading is the loudest thing on the page.

| Role | Size | Leading | Tracking | Weight | Tier | Separates on |
|---|---|---|---|---|---|---|
| `type.title` | 36 | 1.2 | −0.02em | strong | `text.primary` | size |
| `type.heading` | 20 | 1.3 | −0.015em | strong | `text.primary` | size |
| `type.subheading` | 17 | 1.4 | 0 | strong | `text.primary` | weight, tight leading, space above |
| `type.lead` | 17 | 1.85 | 0 | regular | `text.primary` | leading |
| `type.body` | 17 | 1.7 | 0 | regular | `text.primary` | the baseline |
| `type.supporting` | 17 | 1.5 | 0 | regular | `text.secondary` | tier, tighter leading |
| pull quote (project role) | 20 | 1.4 | 0 | regular, italic | `text.primary` | a bar and a voice, the reading family's italic |
| `type.ui` | 15 | 1 / 1.4 | 0 | regular | `text.secondary` | size, register |
| `type.meta` | 14 | 1.5 | 0 | regular | `text.tertiary` | size, tier |
| `type.label` | 13 | 1.3 | 0 | regular | `text.secondary` | size |
| `type.code` | 15 | 1.6 | 0 | regular, mono | `text.secondary` | family |
| tooltip (project role under `type.meta`) | 12 | 1 | +0.01em | regular | `text.inverse` | the floor |

Seven sizes above the floor; ceiling 36 ÷ 17 = 2.12. An index page's title may sit lower, at `type.heading`. Four roles share 17px, each owning a signal. The pull quote here sits at `type.heading`'s size and parts from the heading on regular weight, the bar and the italic; without a true italic its voice is `weight.strong` instead (the pull quote row in `domains/type/prose-and-emphasis.md`). A subheading and a keyline (if the project has one) both take `weight.strong` and part on leading and space (the keyline row there).

With a serif reading face, the article's chrome may take a sans `family.ui` (the families dial).

## Product

Body 14px, chrome at 13. UI and data roles dominate; two weights, per the weights dial, or a recorded third for headings (below).

| Role | Size | Leading | Tracking | Weight | Tier | Separates on |
|---|---|---|---|---|---|---|
| `type.title` | 20 | 1.3 | −0.02em | strong | `text.primary` | size, leading, and its place: first in the content |
| `type.heading` | 16 | 1.35 | −0.02em | strong | `text.primary` | size, leading, and the section space above it |
| `type.subheading` | 14 | 1.4 | −0.02em | strong | `text.primary` | weight, tracking |
| `type.body` | 14 | 1.5 | 0 | regular | `text.primary` | the baseline |
| `type.supporting` | 14 | 1.45 | 0 | regular | `text.secondary` | tier |
| `type.ui` | 13 | 1 / 1.4 | 0 | regular; the current item per its dial | `text.secondary` | size, register |
| `type.data` | 13 | 1 | 0 | regular; totals strong | `text.primary` | tabular figures |
| `type.label` | 12 | 1.3 | 0 | regular; strong as a field label | `text.secondary` | tier |
| `type.meta` | 12 | 1.4 | 0 | regular | `text.tertiary` | tier |
| group label (project role under `type.label`) | 12 | 1.3 | 0 in sentence case; +0.06em in capitals | regular; strong in capitals | `text.tertiary` | tier or case, and the space above; no rule |
| `type.code` | 12.5 | 1.5 | 0 | regular, mono | `text.secondary` | family |

Five sizes plus code; ceiling 20 ÷ 14 = 1.43, inside the ceiling dial. The 12.5 compensates for a family rather than serving a role: monospace runs wide and steps down to fill the same measure. The row applies wherever literal code appears; paths, URLs, IDs and hostnames follow the identifier face dial.

Headline figures — a stat strip's values, a plan card's price — have no row: how large they may go is `type.size-follows-rank`. The tracking column follows the tracking dial and its note.

Where a dense table drops its sizes, how a field's label and hint part, and where an app's page title sits are the patterns domain's: lists and tables, forms, and the shell.

### Three weights: quiet, lifted, heading

The recorded third weight, for a dense screen where most lines share two or three sizes and each needs a quiet and a lifted voice. Weight is chosen by what the text is doing in that spot; the table goes into `DESIGN.md` as written, one row per size in use. For example:

| Size | Quiet, 400 | Lifted, 500 | Heading, 600 |
|---|---|---|---|
| 20 | — | — | the open record's title |
| 16 | — | — | pane, dialog and section headings |
| 14 | body, descriptions, a board card's title | a list row's title | `type.subheading`; unread row title (the state weight) |
| 13 | a row's second line, a card's time | nav items, header-bar page title, tabs, buttons, table header labels | — |
| 12 | timestamps, hints, captions | field labels, a group label's count | — |

Where this table is recorded it replaces the ladder's weight column, and nav items, tabs and buttons sit lifted throughout (the weight on the current item dial says what then marks the current one). Beyond `type.every-weight-has-a-job`, nothing inside a row, card or folder goes above 500 but the state weight. A board's card titles sit a step lighter than a list's row titles: a board shows many titles at once, and at 500 the whole board reads heavy.

Correcting a table that came out too heavy: the weights dial's note.

### Worked example: Tally

**Tally**, a fictional invoicing app: preset `product`, with `app/(marketing)/** → expressive`; a grotesque with a large x-height, tabular figures, no italic, weights 400 and 500. The app shell is the product ladder above; its tokens are in `reference/web/type/tokens.md`.

`type.subheading` shares the body size and separates on weight; `type.label` and the group label share the meta size and separate on tier, or on case where the group label is in capitals; `type.data` has no size of its own. The marketing area adds a derived `type.display` and a larger ladder, while `type.ui` and `type.meta` stay identical across the boundary (`type.one-ladder-everywhere`).

Its display tier is the neutral-grotesque derivation in `display-tier.md` — 960 ÷ (20 × 0.52) and 343 ÷ (14 × 0.52), between 375px and 1280px viewports: 47 → 92px at 1.0 leading and −0.035em. Against a 28–40px expressive `type.title`, it stays above 1.5× at both ends.

## Expressive

Body 18px, a wide ladder, and a derived display tier above it all (`display-tier.md`).

| Role | Size | Leading | Tracking | Weight | Tier | Separates on |
|---|---|---|---|---|---|---|
| `type.display` | derived, fluid | 0.95–1.05 | −0.035em | `weight.display` | `text.primary` | size, family |
| `type.title` | 28 → 40, fluid | 1.15 | −0.025em | strong | `text.primary` | size |
| `type.heading` | 28 → 36, fluid | 1.2 | −0.02em | strong | `text.primary` | size |
| `type.subheading` | 21 | 1.3 | −0.01em | strong | `text.primary` | weight |
| `type.lead` | 21 | 1.55 | 0 | regular | `text.primary` | leading, weight |
| `type.body` | 18 | 1.6 | 0 | regular | `text.primary` | the baseline |
| `type.supporting` | 18 | 1.5 | 0 | regular | `text.secondary` | tier |
| `type.ui` | 16 | 1 / 1.4 | 0 | regular | `text.secondary` | size |
| `type.label` | 14 | 1.3 | 0 | strong | `text.secondary` | weight |
| `type.meta` | 14 | 1.5 | 0 | regular | `text.tertiary` | tier |
| eyebrow (project role under `type.label`) | 13 | 1.2 | +0.08em, caps | strong | `text.secondary` | case |
| `type.code` | 16 | 1.6 | 0 | regular, mono | `text.secondary` | family |

Seven sizes above the floor, excluding display; ceiling 40 ÷ 18 = 2.2. Title and section headings are fluid with display (the responsive sizes dial). Heading and phone title meet at 28 at the narrowest width; the title separates there on position and the space above it, acceptable because it is alone at the top of its page and never smaller than the heading. A landing page whose top heading is the display has no title, so the display dial's gap is measured against the heading: at least 42px on a phone and 54px at full width here.

The 21 lead clears `type.size-follows-rank` under a 28 heading, not under a 21 subheading; a lead never opens a subsection.

## Adding a role

Ask, in order:

1. **Can an existing size take it with different leading, weight or tier?** Usually.
2. **Is it a new role, or a variant in a different container?** "Card title" and `type.subheading` are one role. "Modal title" is `type.heading`.
3. **If it needs a size, which neighbour does it displace?** A ladder that only grows stopped being a system; name the two sizes it sits between and why neither can take it.

Record the answer as a project role under its canonical parent, with its separating signal.

## Cutting a ladder

Cut from the top down, asking after each cut what the next rung was holding up: removing one size often takes others that existed only to sit beside it. A worked cut, and why each size went: `glass/type/scale.md`, What was deleted.

Three of its four cut sizes served the size above them, the usual shape.

## Small steps are not small

In the 11–16px band a 1px step isn't negligible: perceived difference scales with ratio, and 1px at 12 is 8%, more than 2px at 24. Size also does the least work there — a 13px meta line and a 14px paragraph differ mostly by tier and position — so a small step can be a small supporting signal. Above the text range steps must widen; 2px at 40 is noise.

## Viewports

Outside what the responsive sizes dial allows, nothing resizes. A phone held closer roughly cancels its narrower column, so a 17px paragraph reads at a similar apparent size; bumping body up gives four-word lines and a dominant ragged edge.

## Units

One unit across the ladder (`type.text-scales-with-the-reader`); on the web, `rem` and the conversions: `reference/web/type/tokens.md`.
