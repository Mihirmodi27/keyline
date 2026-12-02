# Presets

The laws in each domain guide hold under every preset. What a preset changes is the **dials**: how far the type scale may climb, how many weights there are, how much colour is spent and where, how long motion runs, how much of the page is allowed to be loud.

A preset is a starting character, not a costume. Pick the one whose *reader* matches the project's reader, record it in `DESIGN.md`, and then override individual dials where the project has a reason to. The override goes in the file with its reason — a dial moved without a reason is how a system turns back into a pile of values.

Each domain guide owns the numbers for its own dials, in its `## Dials` section. This file only sets the character and says, in a line per domain, what that character means. When the two ever disagree, the guide wins, and this file is the one to fix.

Some choices have no preset default because good products go both ways on them. They are chosen once per product, asked at `init` and recorded in `DESIGN.md`: the rows of each guide's **Chosen once** table, such as the shell, the first view of a list, the table header style (`table.style`), the identifier face and, in product, a heading serif.

## How to pick

Ask what the reader is doing.

| If the reader is mostly… | Preset |
|---|---|
| Reading — articles, docs, a portfolio, a changelog, anything where the text is the product | `editorial` |
| Working — scanning, comparing, entering data, coming back every day | `product` |
| Being persuaded — landing pages, launches, campaigns, a brand site seen once | `expressive` |

**Glass stands apart from the three.** It isn't a reader type. It's one finished system, modimihir.com's, with its values and components included. Whenever presets are shown to the user, in a question, a list or a report, show the three reader presets together as the choice. Put Glass after them on its own line, never as a fourth option among them: *"Or `glass`: modimihir.com's exact system, values and components included."*

Mixed projects are normal. A SaaS app with a marketing site and docs is `product` with two areas overridden: the marketing routes `expressive`, the docs `editorial`. Record areas by route or directory, not by feeling, so a command touching a file can tell which character applies. The detector, the live guard and the audit read them too: a file is judged by its area's preset, a page by the area its source file or its route falls in.

When the evidence doesn't settle it, propose one, say what evidence you used, and ask. Don't guess silently — the preset shapes every later decision.

## `editorial`

*The interface should disappear so the reading doesn't.* Restraint is the point, and a single loud moment reads as craft because nothing else competes with it.

- **Type** — a dense ladder that keeps the reading loudest.
- **Colour** — near-monochrome, the accent spent on focus.
- **Layout** — one reading measure every page shares.
- **Surfaces** — mostly flat; translucency, if any, only on chrome.
- **Motion** — short, and only where it makes a change legible.

## `product`

*The interface is a tool, and the reader is fluent in it.* Density, predictability and scannability beat atmosphere. Signal has to survive a screen full of data.

- **Type** — tighter, smaller steps; UI and data roles dominate; one family, a heading serif only by choice.
- **Colour** — near-monochrome with a real status palette, and one accent hue that acts; navigation stays neutral, links in text colour.
- **Layout** — an app shell rather than a single measure; tighter spacing, still grouped; 0.5px hairlines for edges and dividers.
- **Surfaces** — content on the page, rows parted by hairlines; a card only for one object; translucency only on floating layers (the depth guide's translucency dial).
- **Motion** — shortest of the three; nothing delays a repeated action; one finite loop on the item waiting on the reader, and at most one set piece, on the agent surface's first load.

## `expressive`

*The interface is making an impression, usually once.* Scale, colour and motion are allowed to carry brand — but still by rule, or it turns into a template.

- **Type** — a real display tier far above body, possibly a second family.
- **Colour** — a brand palette used broadly, each colour placed by rule.
- **Layout** — sections may go full-bleed; paragraphs keep the measure.
- **Surfaces** — depth, gradients and translucency as brand material, each with its fallback.
- **Motion** — longer and more characterful on entrances; exits still get out of the way.

## `glass`: a finished system, apart from the three

The Glass preset is one finished system, exactly as it runs on [modimihir.com](https://modimihir.com), with every dial already decided. It is not `editorial`, nor any of the three: it was built for one text-first portfolio, it reads closest to editorial in what it's for, and it goes its own way in the places listed below. Offer it only when the user wants that system itself rather than their own — `/keyline init` copies its values from the tables in each `glass/<domain>/guide.md` into `DESIGN.md`, in the project's own names wherever the project already has names, and each guide supplies the exact recipes, with drop-in token files and components under its `assets/`.

A `glass` project can still override a dial. It should expect to: the Glass values were chosen for one text-heavy portfolio, and a project that isn't one will find the places they don't fit.

### Where Glass departs

These are Glass's own choices, kept because the site made them, not because they hold elsewhere. Against the laws they are recorded decisions; against editorial's dials they are Glass's own values. `init` writes each into `DESIGN.md` under `## Decisions`, as Glass's, so an audit doesn't raise them as findings. A project that drops one goes back to the law or the editorial value.

| Glass does | Departs from | Where |
|---|---|---|
| The dock drops the current item's background while the pointer is over the dock | `color.one-current-item` (the mark stays put) | `glass/motion/shared-element.md` |
| Opacity entrances, the route fade and `.reveal`, run on the house curve, which overshoots slightly | `motion.one-curve-no-overshoot` | `glass/motion/guide.md` §2 |
| Two icon-fill transitions are removed under reduced motion, not given a reduced path | `motion.reduced-motion-substitutes` | `glass/motion/guide.md` §13 |
| The folder's preview cards rise on hover (`LIFT`) | the card hover dial: wash | `glass/motion/guide.md` §3 |
| Two set pieces, each once a session | the set pieces dial: at most one | `glass/motion/guide.md` §14 |
| Sound on by default, muteable | the sound dial: absent, or opt-in | `glass/motion/guide.md` §12 |
| Press scales to 0.92 | the press feedback dial: 0.96 | `glass/motion/guide.md` §12 |
| Prose at 14px, about 90 characters a line | `type.body` and `measure.reading`: 16–18px, 65–75 characters | `glass/type/guide.md` §1, `glass/layout/guide.md` §1 |
| Tooltips at 11px | the readable floor dial: 12px | `glass/type/guide.md` §1 |
| Radii of 6, 9, 10, 12 and 16px | the radius ladder dial: 4 / 8 / 12 / 16 | `glass/layout/radius-and-elevation.md` |
| A frosted pocket on still art, beside the floating chrome | the translucency dial: chrome only | `glass/depth/guide.md` |
