# Typographic System

A type system is a set of promises about hierarchy: that the largest thing on a page is the most structural, that two things at one size do the same kind of job, that a reader who has learned one page can read the next. This guide builds those promises for a project and checks the code keeps them.

The organising idea is **a size exists because a role needs it** — not because a ratio produced it or a template wanted to feel important. The laws hold under every preset; the dials move between them.

## Before you start

Reads `DESIGN.md` `## Type`.

## Laws

### `type.sizes-belong-to-roles` Sizes belong to roles, above a readable floor

*Was type law 1.*

**Every size on the ladder names the role that needs it, a size no role claims is deleted rather than kept for variety, and nothing a reader must read sits below the readable floor.**

A ratio doesn't produce a ladder: it leaves too few sizes in the band where chrome lives and unclaimed ones above the ceiling that invite use. A base size no role claims, a default body size nothing sets on purpose, is waiting to be used by accident. Below the floor type is recognised, not read: a lettermark, lettering on a card. Type inside artwork — an illustration, a diagram, a mock drawn as an image — is exempt from the ladder, as `color.tokens-name-jobs` exempts colour there, but a label in it that a reader must read still clears the floor.

→ Per-preset ladders, against modular scales, adding a role and cutting a ladder: `domains/type/ladders.md`.

### `type.one-ladder-everywhere` One ladder, every template

*Was type law 2.*

**No template opens off the ladder, and templates of one kind open alike.**

A page type with its own hierarchy is opting out of the system, not expressing importance, and readers feel the opt-out as inconsistency before they notice sizes. An article may open above an index (the ceiling dial), but every article opens at one size and every index at another. Areas on another preset are declared by path in `DESIGN.md`, not drifted into, and roles crossing the boundary — navigation, `type.ui`, `type.meta`, the footer — keep one set of values, so the chrome doesn't change between marketing site and app.

A pane title a step heavier on one page than on every other reads as a bug (`patterns.one-role-one-style`, applied to type). Sibling controls in a strip match in size, weight and icon; where they differ, the better one wins.

### `type.size-follows-rank` Size follows rank

*Was type law 3.*

**Size never rises as rank falls: nothing set under a heading is larger, heavier or louder than it, and no other heading, figure, metric or count on a page is larger than the page's top heading.**

A lead larger than its heading reads as paragraphs shouting over their titles; a section heading or a row of stat figures set above the page's top heading inverts the page, and the eye lands on a number before it knows where it is. Check the pairs — `type.lead` against `type.heading`, `type.heading` against `type.title`, the figures against the top heading — since a violation only shows where two meet. `type.display` obeys it too: one loudest moment per page. A page title set in a header bar is chrome (`domains/patterns/shell.md`); the page's top heading is then the first heading in its content, and rank runs from there.

A figure that *is* its block's content — a price on a plan card, a value in a stat strip — is data, not a tier: it may be larger than its own label, which keeps the lead by position and weight, but never larger than the page's top heading, and never above `type.title` whatever heading comes first. A figure strip under a chrome-only title, above the first section heading, still stops at `type.title`, the size the page's title would take in the content.

Inside a row or card, **the title is the darkest text.** A greyed title is outranked by its own metadata, and a list of them reads as all grey; greying one to carry a state is `color.state-not-colour-alone`.

### `type.each-role-owns-a-signal` Roles at one size each own a signal

*Was type law 4.*

**Two roles at one size differ on weight, leading, tier, a rule or spacing, and each owns at least one signal no other role at that size uses.**

That is a short ladder working, not failing. At body size `type.lead` may part from `type.body` on leading alone, `type.subheading` on weight and the space above, `type.supporting` on tier; a further role there needs an unused axis, or it isn't a role. On a short ladder each of those values is a signal, so it is exact.

**When you remove a signal, audit the ones you left in.** A pull quote's faint border survives only while the quote is also larger than the body; when the size step goes, the border has to become a real bar.

Between sizes, size is the weakest signal in the 11–20px band, so **a step up in rank moves a second signal with it** — weight, tracking, leading or the space above — never size alone (the tracking dial).

→ Reading blocks and the signal each owns: `domains/type/prose-and-emphasis.md`.

### `type.every-weight-has-a-job` Every weight and every family has one job

*Was type law 5.*

**Weight marks structure and state, never decoration, and every weight and family in use has a job you can name; one with no job isn't loaded.**

A heading's job is to be found, not to be loud: push headings to the heaviest weight and subheadings and strong emphasis have nowhere left to go, which is how systems end with five weights and no hierarchy. The count is a dial; the discipline isn't.

**Pick weight by what the text is doing there, not by how important it feels.** One size can carry a quiet, a lifted and a state weight, and the titles in a dense set sit a step lighter than a page heading, or the page goes heavy (the weights dial). Lift one step at most, never on two neighbouring lines: a card's time and title both lifted cancel out. Every title in a set takes one weight.

**Weight carries one state per product**, and none on hover (`motion.hover-keeps-layout`). Where the reader is gets marked by `color.one-current-item`; weight is one form that mark may take (the weight on the current item dial).

A second family earns its place with a second register — literal code, a brand display voice, interface text beside a serif reading face — never because "headings should feel different". How identifiers are set is a choice (the identifier face dial).

→ Three weights by size, quiet, lifted and heading: `domains/type/ladders.md`.

### `type.registers-stay-apart` Reading, interface and display text are set apart

*Was type laws 6 and 8.*

**Display, reading and interface text each keep their own leading, and reading text its own measure and tier; a role never borrows another register's values, even at the same size.**

Leading must exceed the gap inside a line, which the x-height sets: a ratio that reads generously at display size collides at body size. Chrome is set for scanning and prose for sustained reading, so a nav row and a paragraph can share a size and nothing else. When something looks off, check first for an interface role with reading values, or the reverse.

| Register | Roles | Rule |
|---|---|---|
| Display | `type.display`, `type.title`, `type.heading`, `type.subheading` | Tighter as size grows; a wrapping title gets a touch more than a heading |
| Reading | `type.lead`, `type.body`, `type.supporting` | More open as the passage or measure lengthens; `measure.reading`, `text.primary` |
| Interface | `type.ui`, `type.label`, `type.meta`, `type.data` | A single line in a fixed-height box takes the box's height; the multi-line dial where it wraps |

### `type.tracking-corrects-size` Tracking corrects for size

*Was type law 7.*

**Tracking tightens as type grows above the text range, stays at zero on body copy and opens on tiny text and capitals, always in proportion to the size, never as a fixed amount.**

Sidebearings are drawn for text sizes: scaled-up type looks loose until pulled in, and tiny type and capitals need more air. A fixed amount right at a heading destroys small text. Never track body copy, which is read by word shape. Inside the text range tracking may also move with rank, as a role signal (`type.each-role-owns-a-signal`). Tracking at six different steps means the scale is doing too much work.

→ On the web: `reference/web/type/tokens.md`.

### `type.emphasis-uses-existing-axes` Emphasis maps onto axes the system already has

*Was type law 9.*

**Emphasis and strong emphasis keep their meaning and map onto weight, tier or a true style the family ships, never onto a synthesised style and never onto anything heavier than a heading.**

Assistive technology announces emphasis, so the meaning stays and only the look maps. A missing italic or bold should show as a gap in review, not as a faked glyph in production. Strong emphasis takes `weight.strong`, not the platform's default bold, and runs a few words at most; a long bold clause reads as a heading that failed to get its own line. The mapping covers every element that arrives with a default style — citations, quotations, table headers — not only the two emphasis tags.

→ Per preset: the italic, strong emphasis and citations dials. On the web: `reference/web/type/text.md`.

### `type.aligned-numbers-are-tabular` Numbers that align are tabular

*Was type law 10.*

**Any number in a column, a table, a timestamp, a counter or anything that updates live uses tabular figures.**

Proportional digits change width, so a live value shakes and a column of figures never lines up. `type.data` is usually `type.ui` or `type.body` with tabular figures, not a size of its own. Where they're switched on is the numerals dial. The feature fails silently when the family lacks it, so check it ships.

→ Figures, and where tabular is mandatory: `domains/type/numerals-and-loading.md`. On the web: `reference/web/type/text.md`.

### `type.imported-text-joins-the-ladder` Imported text joins the ladder

*Was type law 11.*

**Text whose markup you don't control — rendered Markdown, rich-text fields, imported documents — has every element it can emit mapped onto a role the ladder already has, and its top heading never outranks the page it sits on.**

Left alone, imported prose brings the renderer's own ladder, and the page quietly runs two systems. A document's first and second heading levels map to `type.heading`, never `type.title`. An element the mapping misses falls through to the default, so list what the source can emit and map or strip each one.

→ The mapping: `domains/type/prose-and-emphasis.md`. On the web: `reference/web/type/text.md`.

### `type.font-arrives-in-place` The font arrives without moving the text

*Was type law 12.*

**When a face arrives after the text has drawn, every line stays where it was: the stand-in takes the face's measurements, or the face is there before the first frame.**

A swap between faces with different metrics reflows every line under the reader, worse than a short wait, and costs most where one string carries the screen — a hero headline, one large number. Load only the weights the `## Type` table lists. Where fonts ship inside the app, this holds by construction.

→ On the web: `reference/web/type/loading.md`.

### `type.text-scales-with-the-reader` Text scales with the reader

*New.*

**Every text size grows when the reader zooms, and no size is set by the window's width alone.**

A size tied to the window's width alone ignores zoom and fails WCAG 1.4.4. Following the reader's own text-size setting as well — the platform's dynamic sizes, a root-relative unit on the web — is the default; a ladder fixed against it, to protect exact small steps, says so in `## Decisions`. One unit across the ladder, or the steps drift apart at every size but the default.

→ On the web: `reference/web/type/tokens.md`.

### `type.marks-match-their-text` Small marks are sized to their text

*Was type law 13.*

**An icon or status glyph set beside text takes that text's size and weight, and no count, badge, pill or checkpoint beside a label is taller than the label's line or set larger than its text.**

A mark larger than its word is read before the word, and a count pill taller than its label's line outweighs what it counts. Beside a title, then, a glyph takes the title's size; a count may sit a step smaller or lighter than its label, never larger. Measure the drawn glyph, not its box: on a 24-unit grid with 2 units of padding, a 16px box draws about 13px. Stroke follows the text's weight, and retuning a stroke beats switching family. One icon family per product; which one, and whether a glyph takes a filled twin when current, are dials.

→ On the web, measuring them: `reference/web/type/audit.md`.

### `type.cut-text-reads-in-full` Text cut short can be read in full

*New.*

**A label, title or name that is cut short shows its whole text on hover, on focus and on tap.**

A name the reader can't recover is one they can't act on, and a cut that opens only under a mouse leaves keyboard and touch readers with half a word. How the text is cut is the cut text dial.

→ On the web: `reference/web/type/text.md`.

## Dials

| Dial | editorial | product | expressive |
|---|---|---|---|
| `type.body` size | 16–18px | 14px | 17–20px |
| `type.ui` size | body − 1–2px | 13px (12px in dense tables) | 15–16px |
| Ceiling: `type.title` ÷ `type.body` | ≤ 2.25 for an article's or page's title; index and chrome titles may sit lower | ≤ 1.6 | ≤ 2.5 |
| `type.display` | none | none | one per page, derived from the measure; ≥ 1.5 × `type.title` at every width (× `type.heading` where the display is the page's top heading) |
| Distinct sizes above the floor (excluding display and code) | ≤ 7 | ≤ 7 | ≤ 8 |
| Readable floor | 12px | 11px | 12px |
| Weights | 2: `weight.regular`, `weight.strong` | 2: `weight.regular` 400, `weight.strong` at 500; a third (600, headings) only for a recorded job | 2 for text, plus `weight.display` |
| Weight on the current item | `weight.strong` where colour's current-location dial marks by weight; otherwise none | Choose at init: `weight.strong` on the current item, or every item lifted and the fill alone marking it | as product (was type law 5) |
| Families | one for reading, plus a system-stack mono for code; a second for interface text when the reading face is a serif | one, plus a system-stack mono wherever literal code appears | up to two (`family.display`), plus mono |
| Leading, reading | 1.6–1.75 | 1.45–1.55 | 1.5–1.65 |
| Leading, headings | 1.2–1.3; a subheading to 1.4 | 1.25–1.35; a subheading to 1.4 | title 1.1–1.2, headings 1.2–1.3; display 0.95–1.05 |
| Leading, multi-line UI | 1.4 | 1.3–1.4 | 1.4 |
| Leading, single-line UI | 1, in a fixed-height box | 1 | 1 (was type law 6) |
| Tracking at the top of the ladder | −0.02em | −0.02em on every heading from 14px; −0.04em on a figure or title at 24px and over, under a recorded raise of the ceiling | display −0.03 to −0.045em |
| Tracking, capitals | +0.04–0.08em | as editorial | as editorial; eyebrows +0.06–0.1em |
| Italic | true italic, if the family ships one, for emphasis; without one, emphasis → `text.secondary`, no slant | none: emphasis → `text.secondary`, no slant | true italic, if the family ships one, for emphasis, and allowed as a display voice |
| Strong emphasis | `weight.strong`, lifted to `text.primary` | `weight.strong` | `weight.strong` |
| Citations | true italic for citations and titles of works, or the emphasis mapping | the emphasis mapping | true italic |
| Numerals | tabular wherever numbers align or update; proportional in prose | tabular on every number, scoped to numeric elements, not the whole page; slashed zero on IDs and codes | proportional in display, tabular in data |
| Responsive sizes | the article title only: one smaller step on phones | none | display, title and section headings fluid, each with a fixed intercept |
| Icon beside text | the drawn glyph 1–1.1 × the text (13px text → 13–14px), a 4–6px gap at that size | as editorial | as editorial (was type law 13) |
| Icon stroke | 1.75 on a 24-unit grid beside 400–500 text | as editorial | as editorial (was type law 13) |

**Chosen once.** Good products go both ways on these, so no preset has a default: `init` asks, and `DESIGN.md` records the answer.

| Choose at init | Options | From |
|---|---|---|
| Identifier face | mono · the text face's tabular, slashed-zero figures in a pill | (was type law 5) |
| Label case, per label role | sentence case, parted by tier · capitals, tracked (the capitals dial) | |
| Heading serif (product) | none · a serif for headings only, at the heading weight | |
| Icon family | any one family, with filled twins if the icon state below takes them | (was type law 13) |
| Icon state | one glyph in every state, shown by colour or fill · outline at rest, its filled twin when current | (was type law 13) |
| Cut text | wrap to a second line, then cut · fade out at the end of one line · an ellipsis | new |

**Ceiling.** The ratio, not the pixel value, carries character. An editorial article's title has to read as the start of the piece — an 18px body takes a title near 40px — while everything inside stays close to the body; index pages and chrome titles may sit lower, still on the ladder. Glass keeps a lower ceiling by decision (`glass/type/guide.md`). A raise costs more than one size, as every tier between wants a step: record it with the role that needed it.

**Display.** Derived from the headline and the column, not body × ratio: `domains/type/display-tier.md`.

**Weights.** Product runs two, with `weight.strong` at 500: on a dense screen headings are found by size, tracking and tier, and a 600 heading forces a middle weight for tabs, totals and labels to hold their own against it. A third weight needs a job the two can't carry, recorded in `DESIGN.md`; the commonest is 600 for headings on a dense screen, with weight picked by job at each size in a table (`domains/type/ladders.md`). Either way product drifts heavy, and the first pass is usually a step too heavy everywhere: expect to step weights *down*, one role at a time and each across the whole app, then sweep (`system/iteration.md`), rather than re-pick the scale. A partial step-down is worse than none. Expressive's `weight.display` can go *lighter* than regular.

**Weight on the current item.** Colour owns the current item's mark (`color.one-current-item`); weight is one form it can take, and only while weight carries no other state. Where unread rows step up, or every nav item sits lifted under the three-weight table, the fill alone marks current. A page's current tab follows this dial like any current item: it takes `weight.strong` where the dial gives the current item weight, and where tabs sit lifted its underline alone marks it. The underline is the shell pattern's (`domains/patterns/shell.md`).

**Leading.** The reading range is `type.body`'s and moves with the measure, so wide measures sit at the top; `type.lead` sits above it and `type.supporting` below, each on its own exact value. Product sits lowest: short reading copy, narrow measure.

**Tracking.** Values scale with how far above the text range the ladder climbs; a family with an optical-size axis does some of it itself and sits at the low end. Product's −0.02em from 14px sits inside the text range, so it is a role signal moving with weight, not a size correction; body, labels and interface copy stay at 0.

**Readable floor.** Product can go to 11px because its reader is fluent and glancing — a column header, a unit, a keyboard hint; editorial and expressive readers are not, and an 11px caption goes unread.

**Families and italic.** With a sans reading face one family carries reading and interface; with a serif, navigation, buttons, tables and forms may take `family.ui`, so a serif doesn't set the chrome. Mono is a system stack unless code is the product. Editorial with a good true italic should use it, since readers rely on it for titles and terms; product rarely needs one and saves a file. Emphasis on a quieter tier gives two-directional emphasis — strong advances, emphasis recedes — that a bold-only system can't, which is why it suits an interface without a usable italic.

**Responsive sizes.** In editorial and product a responsive step is a symptom of a size too large for the narrowest measure: fix the ladder, or on a phone the measure or leading, not a breakpoint (`domains/type/ladders.md`). The editorial exception is the article title, which the higher ceiling lets wrap to four lines at 320px. Expressive's display is derived from a column that changes, and title and section headings scale with it.

**Label case.** Capitals are a valid label style, a choice and never a fault: a group label or a column header in tracked capitals parts from the same-size rows beneath, as sentence case in a quieter tier does more quietly. Keep the chosen case wherever that role appears, and keep the case a project already has. What reads as a template is capitals as texture, an eyebrow over every section. The case of the words themselves belongs to the copy pattern.

## Building it for a project

1. **Read the reader and the family.** The preset sets the dials; the family adjusts them. Note its x-height (a large one reads bigger, so body can sit a pixel lower), true italic, tabular figures, optical-size axis and weights. Record `family.text`; `family.display` only if the preset allows and a register needs it; `family.ui` only beside a serif reading face.
2. **List the roles the project has, not the ones this guide lists** — canonical and project roles (a `kicker`, a `stat`) found in the templates. No instance, no row.
3. **Fix body first, then the ceiling** (`type.body` from dial and family, `type.title` within the ratio); everything else sits between them and the floor.
4. **Place the other roles, reusing sizes** with different leading, weight or tier; a new size only when no unused axis is left, naming the sizes it sits between.
5. **Give each shared-size role its signal** (`type.each-role-owns-a-signal`); a row whose only signal is shared at that size is a collision to fix now.
6. **Set leading per register and tracking per size** from the dials.
7. **Map emphasis, numerals and imported prose** onto those roles, and size the marks beside each.
8. **Ask the choices made once** and record the answers.
9. **Load the fonts** so they arrive in place, only the weights in the table (`reference/web/type/loading.md`).
10. **Check the pairs:** each supporting role against its heading, each template's opening against the others', every figure against the page's top heading.

Worked example, a `product` app with an `expressive` marketing area: `domains/type/ladders.md`. The ladder as CSS, Tailwind or JS-theme tokens: `reference/web/type/tokens.md`.

## Auditing existing code

Inventory first, then read by template — drift is almost always one or two templates running their own scale. Run `node <keyline>/scripts/scan.mjs . --ignore <prose and example dirs>`, then the searches in `reference/web/type/audit.md`. Evidence per law:

- **`type.sizes-belong-to-roles`.** Each distinct size, its count and role; sizes used once or twice are strays or unnamed roles. Read text below the floor.
- **`type.one-ladder-everywhere`.** Each template's first heading and body size, by path; one element set two ways across routes.
- **`type.size-follows-rank`.** Blocks against their heading; figures against the page's top heading; greyed row titles.
- **`type.each-role-owns-a-signal`.** A role at a shared size with no signal of its own.
- **`type.every-weight-has-a-job`.** Weights loaded against used; a weight with no job; two states on weight.
- **`type.registers-stay-apart`, `type.tracking-corrects-size`.** Rows with reading leading, paragraphs with interface leading, tracked body copy, fixed tracking.
- **`type.emphasis-uses-existing-axes`.** Faked styles, strong heavier than headings, default italics on citations and quotes.
- **`type.aligned-numbers-are-tabular`.** Columns, prices, timers and counters in proportional figures; live numbers watched for a second.
- **`type.imported-text-joins-the-ladder`.** Every point where outside markup is rendered.
- **`type.font-arrives-in-place`, `type.text-scales-with-the-reader`.** Lines that move as the face lands; sizes tied to the window's width; mixed units.
- **`type.marks-match-their-text`.** Icons, counts and badges against the text beside them; sibling controls that differ; a second icon family.
- **`type.cut-text-reads-in-full`.** Every cut label, title and name, opened by hover, keyboard focus and tap.

**Sweep after every type decision** (`system/iteration.md`; its type steps, `domains/type/type-audit.md`).

## Writing back to DESIGN.md

- **`## Type`** — families; a row per role in use (project name, size, leading, tracking, weight, tier, icon size); project roles under their canonical parent with their separating signal; each weight's job, and with three the size × job table; the answers to the choices made once. Keep existing names; mark new ones `proposed`.
- **`## Decisions`** — a third weight and the table that needed it, a raised ceiling and its role, italic for a true italic, a heading serif, a ladder fixed against the reader's text-size setting.

Write back whenever the ladder changes shape — a role, size, weight or family added or dropped. A size without a row is how a ladder turns back into a pile of values.

## Checklist

- [ ] Every size has a role; nothing a reader must read is below the floor.
- [ ] Every template is on the ladder; templates of one kind open alike.
- [ ] Nothing outranks its heading or the page's top heading; row titles are their darkest text.
- [ ] Roles at one size each own a signal; rank moves weight and tracking.
- [ ] Every weight and family has a job; one state on weight.
- [ ] Display, reading and interface text keep their own leading and measure.
- [ ] Tracking tightens with size, zero on body, in proportion to the size.
- [ ] Emphasis maps onto existing axes; nothing faked or heavier than a heading.
- [ ] Every aligned or live number is tabular.
- [ ] Imported text maps onto roles; its top heading never outranks the page.
- [ ] Lines stay put when the face arrives.
- [ ] Text grows on zoom; nothing sized by window width alone.
- [ ] Icons take their text's size and weight; no count or badge is taller or larger than its label.
- [ ] Cut text shows in full on hover, focus and tap.
