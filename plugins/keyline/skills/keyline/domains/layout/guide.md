# Layout and Hierarchy

Layout says what belongs together, what outranks what and what sits on top, before anyone has read a word. **Space and structure are signal, so every value must mean one thing**: a gap says whether things belong together, a radius how deeply an object is nested, a line's weight whether it divides or bounds, a layer how permanent it is. A value picked for how it looks rather than what it says is how a layout drifts into feeling arbitrary, and why the drift is so hard to name in review.

This guide speaks in roles such as `space.group`; the code says whatever `DESIGN.md` maps them to. The laws hold under every preset; how wide, how loose and how round are dials.

## Before you start

Reads `DESIGN.md` `## Layout`.

## Laws

### `layout.one-reading-measure` Running text has one reading measure

*Was layout law 1.*

**Every block of running prose sits at the reading measure, set once in characters of the body text and shared by every template that shows prose, and no paragraph longer than two lines leaves it.**

Past about 80 characters the return sweep lands on the wrong line; under about 55 the eye spends more effort returning than reading. Those bounds hold on every preset, and the measure dial picks inside them. The measure is set in characters of `type.body` and resolved to a width, never picked as a round number first. Sharing it buys **positional continuity**: clicking from an index summary to its detail page reads as the summary expanding, not as arriving somewhere else, and a template with its own width breaks that on every route in or out.

Non-prose content — an image wall, a data table or a diagram at `measure.wide`, a full-bleed band on an expressive page — may leave the measure, as may chrome and rails. Prose inside a product doesn't: settings help, onboarding copy, a changelog entry and an empty state's explanation still sit at `measure.reading`, and a screen-wide paragraph of help text is the commonest product failure of this law.

→ Deriving the measure and checking the narrowest case: `domains/layout/measure-and-rhythm.md`. On the web: `reference/web/layout/measure-and-frame.md`.

### `layout.space-groups` Space groups, and one relation keeps one gap

*Was layout law 2.*

**The gap inside a group is visibly smaller than the gap around it, so a heading sits closer to what it introduces than to what came before, and one relation takes one gap on every screen.**

This is **proximity**: things near each other are read as one group before anything else about them is seen, so a gap that doesn't match the grouping overrides every other cue. With equal margins a heading belongs to neither neighbour. The heading pair's ratio matters more than its values: between 2:1 and 5:1 (the heading pair ratio dial). Below 2:1 the grouping is ambiguous; above 5:1 the group looks marooned. The ratio binds a heading inside a section; one that opens a peer section under its divider takes `space.section` above it instead, because the line already does the grouping (the heading pair note). Elsewhere a group's inner gap is at most half its outer one, unless a visible edge holds the group — board cards may sit closer to the next lane than that, because the lane's own edge does the grouping.

**Symmetric spacing is right only between peers**: sections of a dashboard are siblings and take the same space either side of their divider, while a change of subject takes more space above its rule than below, because what follows belongs to the next heading. **One relation, one gap**: a section heading sits the same distance from its content on every screen; stacked written items — comments, messages, notes — sit apart and never touch; dense rows keep their tight rhythm. Values come from roles — `space.tight`, `space.group`, `space.section`, the heading pair — on one base unit, with half-steps where a ratio needs them; a one-off value is either a missing role or a mistake, and review should be able to tell which.

**Clutter is a spacing problem before it is a colour or type one.** A screen that reads as cluttered or "randomly padded" has gaps that don't group: fix the gaps, the padding and the order of tiers first, and only then touch colour or weight. Inside a card the tiers part by space — the meta line, `space.tight`, the title, `space.group`, the details — not by rules; on a form, label to field is tight and field to field is not, which groups the form without a border round every field; with one gap on everything, readers of a long form attach labels to the wrong field.

→ Spacing at every scale and how each boundary is built: `domains/layout/measure-and-rhythm.md`. Glass's own values: `glass/layout/guide.md`.

### `layout.content-on-the-page` Content sits on the page, not in boxes

*Was layout law 3.*

**Content sits on the page, and the quietest device that holds a group wins — space, then a tint or a hairline, then a card — so a grid of boxes never arranges a page's unlike sections.**

**Common region is real, which is why boxes are scarce.** A shared boundary makes things read as one group strongly enough to beat proximity, so boxing every region erases the grouping it was meant to show. A bento mosaic sizes each box to fill the mosaic rather than fit its content, turns reading order into a puzzle, and gives every region its own edge, padding and radius. Unboxing it is half the fix; the other half is putting a boundary back (`layout.sections-show-their-boundaries`), or the sections run together.

So sections are full-width bands parted by hairlines that run the panel's full width; lists and split views run edge to edge; a grid of cards is for a collection of like objects only. **A set of figures is one row**, each figure over its label, parted by vertical hairlines — not a tile per figure; the row wraps and stacks cleanly where tiles become a column of boxes. Improving a design that has stat tiles folds them into one strip, because that is this law and not a divider dial, unless keeping them is recorded under `## Decisions`; how a dashboard's figures behave is `domains/patterns/dashboards.md`. What makes something a card, and that nothing is boxed inside one, is `depth.card-is-one-object`.

Each quiet device keeps one style across the product — one group-label style (the group label dial), one table style — since two styles of one device read as two products stitched together: `patterns.one-role-one-style`.

### `layout.sections-show-their-boundaries` Every boundary between sections can be seen

*Was layout law 3.*

**A page is its sections stacked in reading order, or a content column beside a rail, each opened by its heading; the device dividing two sections is chosen by what they hold, and one kind of boundary takes one device across the product.**

The reader sees where one section ends and the next begins without reading. This table is the one place Keyline decides whether a region gets a surface; the depth guide builds whatever surface it gets:

| The sections | The divider |
|---|---|
| Peer regions of a working page on a plain ground — a dashboard's overview, trends and action items; an admin page's bands; a record's detail groups | A hairline between each, running the panel's full width, with `space.section` either side; none after the last |
| Peer regions on a tinted ground — the page is `surface.subtle` and its regions sit on it as surfaces | Each region is a surface (`depth.level-follows-behaviour`); the ground between them is the divider, so no lines. This is the other ground, not an exception: which ground a product has is chosen once (below) |
| Unlike regions within one section — a chart over the table it summarises, content beside its rail | A hairline between them: horizontal, or vertical and centred in the gap beside a rail |
| Prose sections in a reading column — an article, docs, an essay | Space and the heading pair (`layout.space-groups`); a measure-wide rule only at a change of subject — an appendix, the author block, related reading — never at every heading |
| Groups of settings or form fields that save or reset together | A panel each, its title and one line of description at the top, its save action inside it. Whether the panel takes a shadow is the depth dial "section panel framing" |
| A landing page's sections | Space at the section gap; a section of another kind — a logo strip, a testimonial, the closing call to action — becomes a full-bleed tinted band, and the band's edges are the divider |
| Items in a collection | Hairlines between rows, or a grid of like cards — not a section boundary |

**A divider is as wide as what it divides**: in a single reading column, the measure, not the window; between peer regions, the panel's full width, since a line that stops at the gutter reads as a rule under one section rather than a boundary between two. **One device per kind of boundary**: lines between some peer sections and space between others reads as unfinished. **The test is a squint**: blur a screenshot until the text goes, and each section should still read as its own block. Where two run together, move one device up — space, then a line, then a band or a panel — and where the page reads as stripes or a stack of boxes, move one down.

**An existing design's divider stays.** Improving a design whose sections are panels keeps the panels and makes them quieter — one edge, nothing boxed inside — rather than unboxing it into a page that runs together; the table is for a new system.

→ How each divider is built: `domains/layout/measure-and-rhythm.md`. On the web: `reference/web/layout/sections.md`.

### `layout.fill-the-container` A region is filled, and text keeps its measure

*Was layout law 3.*

**What sits in a region fills it — a product page its panel, a list or table its section, a row of steps edge to edge — while prose and forms keep their own measure, and every step of one flow keeps one width.**

A centred column inside a product's content panel wastes the width a working reader opened the window for, and a component a few columns short of its container looks unfinished. The shell, not the page, sets width and outer padding (`layout.one-set-of-edges`). Two things keep a measure inside a filled panel: prose (`layout.one-reading-measure`), and forms and settings, which cap at `measure.form`, left-aligned — at the panel's full width a switch ends up a screen's width from its label. A sign-in or setup flow is one centred column whose width every step shares, so the column doesn't jump as the reader moves through it. A row of steps runs edge to edge, its connectors taking the slack.

### `layout.one-set-of-edges` Edges are shared

*Was layout law 3, in part.*

**Every page shares one frame and one gutter, a container's two side insets are equal, lists share one inner padding, and sibling lists and a form's parts align to one set of edges.**

A gap nobody can explain is a bug, not a style. Two lists on one page share one column grid, so their titles, badges and times line up down the page. A form's title, its fields and its primary button share one left and one right edge. A container inset more on one side than the other reads as something slipped. Where unlike blocks sit side by side the column grid supplies the edges (the column grid dial): a block spans whole columns, and nothing starts inside a column gap.

### `layout.rails-share-the-frame` Rails anchor to the content's frame, and fixed chrome reserves its room

*Was layout law 4.*

**A rail, a table of contents or a margin note is placed against the same frame as the content beside it, so the gap between them holds as the window widens, and anything fixed to an edge reserves its own clearance.**

Against the window, a rail drifts from the text it indexes: fine on a laptop, a stranger on a wide display. A sticky panel is capped to the visible height and scrolls inside itself. A shell's navigation and inspector are rails too, sized as regions of the shell (`domains/patterns/shell.md`). Under a fixed bottom bar or dock, the page's bottom padding exceeds the bar plus its offset on every template whose content can end near the bottom — checked template by template, since the long test page ends in a padded footer and the short index puts its last item under the bar. Where a rail no longer fits: `layout.every-affordance-has-a-way-back`.

→ On the web: `reference/web/layout/measure-and-frame.md`.

### `layout.fills-hang-past-the-text` A filled row hangs past its text

*New.*

**When a row takes a fill — hover, selection, the current item — the fill reaches past the content on both sides, so the row's text stays on the same edge as the text around it.**

A fill drawn to the column's edge pushes the text in by its padding, so a selected row's label sits a step inside the heading above it and the column reads ragged. Let the fill hang into the gutter by the row fill hang dial, and leave the container room for it, so the fill never clips at the panel's edge.

→ On the web: `reference/web/layout/measure-and-frame.md`.

### `layout.rows-align-on-their-content` A row's parts align to the whole row

*New.*

**The parts of a multi-line row centre on the whole row, a nested row starts under its parent's marker with no dead indent, and an icon centres on the text it labels.**

An avatar or chevron pinned to the first line of a three-line row reads as belonging to the title alone, and the row looks top-heavy. A child indented past its parent's marker leaves a strip of nothing that reads as a missing column. An icon placed by its box's top sits high or low against its word; centre it on the text's line. How large the icon is: `type.marks-match-their-text`.

### `layout.one-corner-character` One corner character per screen

*Was layout law 5.*

**One screen has one corner character — rounded or square, never both — siblings share one radius, and a corner nested in another's curve steps down by the gap between them, so the two curves share a centre.**

A square panel beside a rounded card reads as two systems on one screen. A sharp system, square throughout, is a legitimate character and satisfies the nesting trivially; what costs is mixing a round button into a square card. **Nesting is geometry, not taste**: only when the inner radius is the outer minus the gap do the curves share a centre. Too large and the corner pinches; too small and the gap swells at the corners — visible even to people who couldn't say what's wrong. The rule binds concentric corners only, inset by less than the outer radius; anything inset further or set away from the corners takes the ladder's radius for its size, never a square corner by subtraction.

Radius scales with size, not importance, and sub-proportionally: a large panel gets a larger radius than a button, but a proportional one reads as a lozenge. `radius.pill` is only for things with no top and bottom — tags, dots, toggles, tracks; a paragraph in a pill-ended card collides with the curve. **Chips take the screen's corner character**: a square kind tag beside rounded state markers is two characters on one screen. Every chip at one size has one height and one padding, and chips vary only in fill and text. Status markers are rounded and fit their words, and a column of them ends on one right edge; which marker the product uses is colour's status marker choice (`status.marker`). Corners never shrink below what the design had (the radius ladder dial).

→ Nesting worked through, ladders and corner shape: `domains/layout/radius-lines-and-layers.md`. On the web: `reference/web/layout/corners-and-lines.md`.

### `layout.controls-in-a-row-match` Controls side by side match

*New.*

**Controls set side by side share one height and one fill, and no control is bigger than the text it sits beside.**

A search field a few units taller than the button beside it, a ghost button among filled ones at the same rank: the row reads as parts from different kits. The height is the control height dial, one value for every input, select, button and toggle in the row; their shared radius is `layout.one-corner-character`'s, so a select with a sharper corner breaks that law, not this one. Where one control in the row is the primary it takes the primary's fill, and the rest share one. A control set beside a line of text — a toggle by its label, an add button by a group heading — sizes to that line, not to the control height dial. The icons, counts and badges inside them follow `type.marks-match-their-text`, and a pill's padding keeps its proportion (the pill padding dial). How a view toggle is drawn: `domains/patterns/filters-and-toolbars.md`.

### `layout.lines-weigh-by-job` A line's weight says what it's doing

*Was layout law 6.*

**Each line has one job — a divider inside an object, an object's edge, or a deliberate mark — no divider is more prominent than its object's edge, and a frame and the dividers inside it are drawn as one.**

Three jobs, at most three weights: `hairline.chrome`, `hairline.object`, `rule.emphasis` (the line weight dial). A divider stronger than its object's edge makes the object read as two. Where chrome and object share a weight, the divider steps down in colour (`border.divider` against `border.default`), never in weight. **A frame and its dividers are one drawing**: same weight, same inset, meeting cleanly, or a table's edge and its row rules disagree in a way readers see as "the thickness is off" without naming it. A vertical divider spans the content, not the padding. Focus rings, deliberate accent marks and high-contrast modes never take a hairline. On a translucent or unknown backdrop, the line itself is `depth.edge-says-where-it-ends`.

→ On the web: `reference/web/layout/corners-and-lines.md`.

### `layout.layers-order-by-permanence` Layers come from one ladder, ordered by permanence

*Was layout law 7.*

**Every layer comes from one named ladder with room between its rungs, the longer something stays on screen the higher it sits, a dismiss catcher sits directly below what it dismisses, and the skip link sits above every overlay.**

A literal top layer is a bug waiting for its pair. Room between rungs lets a later layer — a once-a-session overlay, a banner — take a free rung without renumbering. A catcher at or above the thing it dismisses eats that thing's own clicks, so a menu seems to ignore every tap; a content popover renders its own catcher immediately before it. The skip link outranks every overlay, so a keyboard reader can always get past a splash or a modal.

| Role | Holds |
|---|---|
| `z.skip-link` | The skip link |
| `z.toast` | Toasts, over modals |
| `z.overlay` | Modals, sheets, once-a-session overlays |
| `z.nav` | Fixed navigation |
| `z.dismiss` | The navigation's tap-outside catchers |
| `z.popover` | Hover cards, dropdowns, content menus |
| `z.raised` | A hovered or focused item |
| `z.below` | A highlight behind content |

The values are the layer ladder dial. Overlays, menus escaping a scrolling region, and toasts render at the root, so the ladder is global rather than trapped inside whatever contains them.

→ The catcher pair, roots and the ancestors that trap a fixed layer, on the web: `reference/web/layout/layers.md`.

### `layout.fork-on-interaction-not-arrangement` Fork when the interaction changes, not the arrangement

*Was layout law 8.*

**Arrangement changes — column count, wrapping, padding, position — are breakpoint work, a change of interaction model is a second component sharing the first one's data and rows, and item size and column count are separate decisions.**

Hover-revealed versus tap-to-open, a sticky rail versus an inline disclosure: one component serving both grows a hover path, a touch path, a collapse rule only one uses, and state that means different things in each. Fork the container and share the rest; two mounted presentations holding state need a sync point or a shared store. "Make them 25% smaller" is a request about size: the items shrink and the row keeps its count unless the count was asked about.

→ The fork test and the touch audit: `domains/layout/forks-gating-and-disclosures.md`. On the web: `reference/web/layout/adaptive.md`.

### `layout.regions-respond-to-their-own-space` A region responds to its own space

*Was layout law 8.*

**A region responds to the space it has, not to the window, at breakpoints named for what changes there and found from the content.**

Inside a shell the content panel narrows when the sidebar opens while the window stays the same, so a list and detail split on the window's width crushes the detail. Measure the region: the list gives way first, and the detail sizes its own gutters, rail and labels so its actions shrink to icons rather than clip. A breakpoint copied from a device list never lines up with the layout; resize until a specific decision fails, and name the breakpoint for it (`bp.rail`, `bp.split`).

→ On the web, container queries: `reference/web/layout/adaptive.md`.

### `layout.every-affordance-has-a-way-back` Nothing is hidden where it can't come back

*Was layout laws 4 and 8.*

**Nothing is hidden where it can't come back: whatever collapses, folds or moves off screen to save room keeps a way back on every input, and a rail that no longer fits becomes a disclosure in the flow rather than vanishing.**

A dock that collapses on scroll and expands on hover loses navigation on a phone for good, so check capability where you hide, not where you reveal. Decoration needs no touch equivalent. What a hover reveals, and its touch and focus paths, are motion's: `motion.hover-reaches-every-input`; this law covers what layout hides.

→ The touch audit: `domains/layout/forks-gating-and-disclosures.md`. On the web: `reference/web/layout/adaptive.md`.

### `layout.view-choices-reset` A view choice is about the thing, so it resets

*Was layout law 9.*

**A choice between presentations of one collection resets on arrival unless a reason is named, preferences about the reader persist, and the switch carries the reader's position across.**

Persist preferences about the *reader* — theme, sound, motion, density — not about a *thing*, or readers land in a mode picked weeks ago for another collection and don't remember choosing it. A named saved view is the exception, persisted as a visible object and recorded; how a page worked daily remembers its own view is `domains/patterns/lists-and-tables.md`, and which second view a collection gets is `domains/patterns/lists-and-tables.md`'s. On the switch, open the incoming view on the item nearest the middle of the screen: leaving a grid at item 60 and arriving at item 1 is worse than not switching. The switch's transition is motion's.

→ Whether it persists, and carrying the position: `domains/layout/forks-gating-and-disclosures.md`. On the web: `reference/web/layout/adaptive.md`.

### `layout.deliberate-at-every-count` A collection looks deliberate at every count

*Was layout law 10.*

**A collection looks deliberate at every count: one or two items stay item-sized rather than stretched, and an owner-curated collection with none disappears — its route, its navigation entry, its section and the dividers round it, all from one flag.**

"No posts yet" on a portfolio publishes an absence to visitors who can do nothing about it: an admission, not information. Which routes exist is content, not routing, so navigation, routes, section list, sitemap and metadata all read the one flag; sections are filtered before dividers are placed, and an emptied route sends the reader somewhere real. When the data is the reader's own they can act, so it gets an empty state instead: `domains/patterns/states-and-notifications.md`.

→ The gate in code: `reference/web/layout/adaptive.md`.

### `layout.collapsed-content-stays` A disclosure hides its content; it doesn't remove it

*Was layout law 11.*

**Collapsed content stays in the document, hidden from sight, focus and assistive technology, and is removed only when it is genuinely expensive or genuinely absent.**

Content that exists only after a click is lost to crawlers, find-in-page and text export. Hidden from sight alone is not enough: collapsed content still reachable by keyboard sends a reader tabbing into invisible prose, and a screen reader reads a section shown as closed. A menu's wrapper stays while its panel goes, so whatever points at the panel still resolves.

→ On the web: `reference/web/layout/adaptive.md`.

### `layout.structure-decided-with-layout` Structure is decided with the layout

*Was layout law 12.*

**Landmarks, heading levels, the skip link and jump offsets are decided in the same pass as the layout, and a heading's level follows the structure, never the size it renders at.**

Retrofitted, they disagree with the page. Two headings at one size can legitimately sit at different levels; never pick a level for its default style. Every navigation landmark is labelled — three unlabelled ones make a page unnavigable by landmark. A jump to a section lands its heading below the reading line, or the contents marks the section before it. The current row, pressed toggles and open disclosures say so to assistive technology. Print is a presentation: chrome hidden, content revealed on scroll forced visible (`motion.never-owns-visibility`).

→ On the web: `reference/web/layout/structure.md`.

### `layout.targets-fit-the-pointer` A target is as big as the pointer needs

*Was layout law 13.*

**Every control's hit area is at least the target minimum for the pointer in use, grown round the drawing rather than by enlarging it, and adjacent touch targets keep a gap between their hit areas.**

That is Fitts's law, and **the hit area is not the drawing**: an icon stays small while padding or an invisible inset grows the target round it, so size never has to be bought with visual weight. On touch, targets closer than the spacing dial let the larger finger press both. The minimums are the target dial.

→ On the web: `reference/web/layout/structure.md`.

### `layout.actions-sit-where-the-eye-is` An action sits where the eye already is

*Was layout law 13.*

**The action used most sits where the reader's attention already is — under or beside what it acts on, never as a false step at the end of a sequence — and a destructive action never takes the corner a hurried flick lands in.**

A menu opens where the click landed; a dialog's primary button sits where the eye finishes the dialog; a row's actions sit on the row, not in a toolbar across the screen. **The edges of the screen are infinitely deep for a mouse** — a pointer can't overshoot them — which is why a dock and a menu bar live there, and why a destructive action stays out of the corner (and last, `patterns.destructive-looks-alike`). Below a phone's width the frequent actions move within thumb reach, at the bottom. Where a setup flow's Back and Skip sit: `domains/patterns/forms-and-onboarding.md`.

## Dials

| Dial | editorial | product | expressive |
|---|---|---|---|
| `measure.reading`, in characters of `type.body` | 65–75; default 70 | 60–70; default 65 — prose inside the product only | 55–70; default 62 (was layout law 1) |
| Page structure | One column every template shares | An app shell: navigation, content and an optional inspector, every page under its own header bar; which shell is `domains/patterns/shell.md` | Sections may go full-bleed; text at the measure |
| `measure.wide` | ≈ 1.5 × `measure.reading` | = `measure.app` | Card grids and multi-column text cap at ≈ 1200–1280px; only full-bleed bands and media run edge to edge |
| `measure.app` | — | Content fills its panel, left-aligned; `measure.form` 640–760px; nav 220–264px; inspector 320–400px | — (was layout law 3) |
| `gutter` (smallest width) | 24–32px | 16px, growing to 24–32px from tablet up | 20–24px |
| Column grid: `grid.columns` / `space.column` | None — the measure is the grid | 4 / 8 / 12 on the content panel, measured on the region; 16px, 24px from tablet up | 4 / 8 / 12 on the window for card grids and section layouts; 16px, 24px from tablet up; prose still at the measure |
| `space.tight` / `space.group` / `space.section` | 8 / 16–24 / 48–72px | 4–8 / 12–16 / 24–32px, `space.tight` at most half of `space.group` | 8–12 / 24–32 / 96–160px (was layout law 2) |
| Heading pair: `space.heading-above` / `space.heading-below` (a ratio of 3:1–4:1 · 2:1–3:1 · 3:1–5:1) | 40–48 / 12px | 16–24 / 8px | 48–80 / 16px (was layout law 2) |
| Section divider values | A rule at `hairline.object` | A hairline at `hairline.chrome` | Bands full-bleed, tint one step off the page; rules, where used, at `hairline.object` (was layout law 3) |
| Group label in content | `type.label` over a hairline rule | The list's group heading, in the style `domains/patterns/lists-and-tables.md` sets | `type.label` over a hairline rule (was layout law 3) |
| Page top space | 80–112px; ≈ 48–64px at phone widths | 16–24px under the page's header bar | Set by the hero; without one, as editorial |
| Row fill hang, each side | 12px | 12px | 12px |
| Radius ladder (small / control / card / container) | 4 / 8 / 12 / 16px | 4–6 / 8 / 12 / 16px | Either 0 throughout, or 8 / 12 / 20 / 28px (was layout law 5) |
| Corner shape | Squircle, a light superellipse, on every corner large enough to show it; pills and circles stay round | as editorial | Any one shape applied globally; a fuller squircle when round (was layout law 5) |
| Line weight (chrome / object / emphasis) | 0.5 / 1 / 2px | 0.5 / 0.5 / 2px; the half pixel for every stroke in a new system | 1 / 1–2 / 3–4px (was layout law 6) |
| Pill padding, side : top | ≈ 2 : 1 | ≈ 2 : 1 | ≈ 2 : 1 |
| Control height: inputs, selects, buttons and toggles in a row | 40px | 32px in dense toolbars and table rows; 36px in forms and page actions | 44px |
| Layer ladder, low to high | `z.below` −10 · `z.raised` 10 · `z.popover` 20 · `z.dismiss` 40 · `z.nav` 50 · `z.overlay` 60 · `z.toast` 70 · `z.skip-link` 100 | as editorial | as editorial (was layout law 7) |
| `target.min`, fine pointer / touch | 24 / 44px | 24 / 44px | 24 / 48px |
| Touch target spacing | 8px between hit areas | 8px | 8px (was layout law 13) |
| Breakpoints | 2–3, on the window; the third where the header's links stop fitting | 3, on regions | 3–4, on the window (was layout law 8) |
| Rail appears at | `measure.reading` + 2 × (rail + gap) + gutters ≈ 1200–1280px | Always a region; collapses at `bp.shell` | Rarely has rails (was layout law 4) |

**Chosen once.** Good products go both ways on these, so no preset has a default: `init` asks, and `DESIGN.md` records the answer.

| Choose at init | Options | From |
|---|---|---|
| Content panel (product) | edge to edge, the panel meeting the window's edges · inset, a rounded panel set in from the window on the page ground | new |
| Page ground | plain, peer sections parted by hairlines · tinted, regions as surfaces and the ground between them the divider (`layout.sections-show-their-boundaries`) | (was layout law 3) |

Three more choices made once belong to patterns: the shell (`domains/patterns/shell.md`), a list's default view and its table header style (`domains/patterns/lists-and-tables.md`), and the field style (`domains/patterns/forms-and-onboarding.md`).

The `glass` preset takes its values from `glass/layout/guide.md`.

**The measure.** Editorial's committed reader sits high, since long lines are efficient in sustained reading when leading pays for the return sweep. Product text is scanned in bursts and sits lower; expressive body runs larger, so fewer characters fit.

**Density.** Product halves editorial's spacing, since a working reader compares side by side and scrolling is friction, but keeps the asymmetry: a dense form with equal gaps is where grouping goes first. Expressive sections are scenes with large gaps, and the heading ratio still holds inside them. **`space.section` decides the gap above a heading that opens a peer section under its divider**; the heading pair note says why.

**Heading pair.** The pair and its ratio govern a heading inside a section, and a prose heading in a reading column. Where a divider parts peer sections, `space.section` either side of the line decides the gap above the heading that follows, and the pair's above value isn't added on top: the line does the grouping, so neither the ratio dial nor the law's 5:1 governs there. Product's 32px over 8px is 4:1, and an editorial or expressive section gap runs further. A band's edge does the same job as the line. A change of subject in a reading column is not a peer boundary: its rule takes more space above than below (`layout.space-groups`), and the space under the rule is the pair's above value.

**Row fill hang.** The hang is the row's own inline padding, given back outside the text's edge; a row inside a narrow rail may hang less, never into a neighbour.

**Radius ladder.** Product matches editorial, because smaller radii (6px controls, 8px cards) read boxy and dated, and with content unboxed the few cards don't tile edge to edge, where large radii leave triangular gaps. Expressive may go round or square, but never keeps four near-identical radii that are really one. **Corners never shrink**: improving a design, every radius it has is the floor. Where a concentric nesting — one whose inset is smaller than the outer radius (`layout.one-corner-character`) — would come out at inner = outer − inset sharper than the inner corner is now, raise the outer radius or trim the inset until they share a centre. An inset at or past the outer radius isn't concentric, so the subtraction doesn't apply and nothing is raised: a 12px card holding a button inset by 12px stays at 12px, and the button keeps the ladder's control radius. How a derived value snaps: `domains/layout/radius-lines-and-layers.md`.

**Corner shape.** Round systems read current through a soft corner. A squircle needs room to show: at 4–6px it reads square, so a ladder that wants the curve seen starts its visible corners at 8px. Pills and circles keep a round end, where a squircle only swells.

**Control height.** These are defaults for a new system: an existing design's own control height wins, and is recorded rather than changed. Product runs two because a toolbar or a table row is dense and a form or a page's actions are not; inside one row every control takes one of them, never both. A height under the touch minimum keeps its drawing and grows its hit area round it (`layout.targets-fit-the-pointer`). The expressive height suits a landing page's calls to action; editorial sits between.

**Line weight.** Product draws every stroke at a half pixel in a new system, because a dense screen is mostly rows and a full-pixel rule on each reads heavy; editorial keeps a full-pixel object edge for the few objects it has. **Polishing an existing design, its line weights stay unless the user asks**.

**Breakpoints.** A single-column site needs two: where the column becomes padding-limited, and where a rail fits. A header with many links needs a third, where they stop fitting on one line.

**The column grid.** A page of unlike things side by side — a dashboard's panels, a landing page's feature rows, a card collection beside filters — needs a shared set of edges (`layout.one-set-of-edges`). A column grid supplies them: columns, the gaps between them (`space.column`), and the page's outer padding (`gutter`; Material calls this the *margin*, and its *gutter* is our `space.column`). The usual counts are 4 on a phone, 8 on a tablet and 12 above. **Material's thresholds — 600, 905 and 1240px — are a starting point, not the law**: move each to where this content stops fitting, and name it for what changes. Past the widest step the content stops growing, capped at `measure.wide`, and the outer padding takes the extra width. The gap is part of the spacing system, on the base unit. **Editorial has no column grid**: one reading column is its own grid. In a product shell the grid lives inside the content panel and is measured on it, so opening the sidebar drops a step rather than squeezing twelve columns into a narrowed panel.

## Building it for a project

1. **Read the preset and the areas.** A `product` app with `app/(docs)/** → editorial` gets a shell for the app and a single column for the docs, sharing one `measure.reading`.
2. **Set the measure from the type**: a character count from the dials for `family.text` at `type.body`, resolved to a width and checked at the narrowest width (`domains/layout/measure-and-rhythm.md`).
3. **Derive the frame.** With a rail, `measure.frame` = `measure.reading` + 2 × (`measure.rail` + gap) + 2 × `gutter`, and `bp.rail` is that width; for a shell, set the region widths, where the inspector and then the navigation collapse, and the two choices made once.
4. **Build spacing from ratios**: the base unit and `space.section`, the heading pair at the preset's ratio, then `space.tight` and `space.group` so every group's inner gap is at most half its outer one.
5. **Stack the sections and pick each boundary's divider** from the divider table, one device per kind of boundary — or the one the existing design already uses. List the things that are single objects, which alone get a card.
6. **Build the radius ladder inward** from `radius.container` through every concentric nesting, and set the corner shape in the same step (`domains/layout/radius-lines-and-layers.md`).
7. **Assign the three line jobs** per the preset; no divider outranks its object's edge, and a frame matches the dividers inside it.
8. **Write the layer ladder**, dropping unused rungs and keeping the room between them.
9. **List the forks and the gates**: which components ship twice and why; which collections are owner-curated (gated) and which are user data (empty states).
10. **Under product or expressive, set the column grid** where pages place unlike blocks side by side; skip it for a single reading column.
11. **Size every control and target**: every row of controls takes one control height, or the existing design's; icon buttons, close buttons, row actions and chips that act get the target dial's hit area, grown round the drawing.

→ Worked example, *Manifest*, a fictional `product` app with `editorial` docs, as tokens: `reference/web/layout/tokens.md`.

## Auditing existing code

Start from the setup scan's frequencies for measures, spacing, radii, layers and breakpoints, then collect per law; the searches are in `reference/web/layout/audit.md`. Evidence per law:

- **`layout.one-reading-measure`.** Measures by route; prose in full-width containers; help text at the panel's width.
- **`layout.space-groups`.** The above : below ratio per heading style; one relation spaced two ways across screens; one-off values with counts; rules parting a card's tiers.
- **`layout.content-on-the-page`.** Per screen, each box and what it holds; card grids arranging unlike sections; a tile per figure.
- **`layout.sections-show-their-boundaries`.** Sections that run together under a squint, or a page of stripes and boxes; peer sections divided by more than one device; existing panels unboxed.
- **`layout.fill-the-container`.** Components short of their container; centred columns in a product panel; forms at the panel's full width; a setup flow whose width changes per step.
- **`layout.one-set-of-edges`.** Pages that set their own width or outer padding; unequal side insets; sibling lists whose columns don't line up; a form's button off its fields' edge.
- **`layout.rails-share-the-frame`.** Rails positioned against the window; sticky panels that don't scroll inside themselves; pages ending under fixed chrome.
- **`layout.fills-hang-past-the-text`.** Filled rows whose text sits inside the column's edge.
- **`layout.rows-align-on-their-content`.** Markers pinned to a multi-line row's first line; dead indents; icons off their text's centre.
- **`layout.one-corner-character`.** Rounded and square on one screen; siblings at two radii, a row of controls included; inner, padding and outer for every nesting; chip shapes per screen.
- **`layout.controls-in-a-row-match`.** Each row of controls: heights and fills side by side, against the control height dial.
- **`layout.lines-weigh-by-job`.** Line weights by job, with counts; dividers stronger than their object's edge; frames heavier than their dividers.
- **`layout.layers-order-by-permanence`.** Every layer value, sorted, and what each holds; catchers above menus; overlays above the skip link.
- **`layout.fork-on-interaction-not-arrangement`, `layout.regions-respond-to-their-own-space`.** Components serving two interaction models; breakpoints on the window inside a resizable panel; panes that clip with the sidebar open.
- **`layout.every-affordance-has-a-way-back`.** Each hover behaviour and its touch equivalent, or "none"; hide-on-scroll without a capability check; rails that vanish.
- **`layout.view-choices-reset`.** View toggles written to storage: what each controls, and any reason.
- **`layout.deliberate-at-every-count`.** "No … yet" on owner-curated collections; grids that stretch one or two items.
- **`layout.collapsed-content-stays`.** Disclosure content rendered only when open; collapsed content still in the focus order.
- **`layout.structure-decided-with-layout`.** Skip link and main target per template; unlabelled navigation; heading levels chosen for size; jump targets that land under the header.
- **`layout.targets-fit-the-pointer`, `layout.actions-sit-where-the-eye-is`.** Element, drawn size and hit size; touch targets too close; frequent actions far from what they act on; destructive actions in a corner.

In a browser, resize from 320px to 2560px watching the rail gap, tab through collapsed disclosures, and run find-in-page on a closed one.

## Writing back to DESIGN.md

- **`## Layout`** — a row for every role set or found: measures, gutter, spacing roles, the heading pair and its ratio, the radius ladder and its nestings, the corner shape, the control height, the three line jobs, the layer ladder, breakpoints named for what changes; the answers to the choices made once; one line per forked component naming the interaction model each version serves.
- **The gate list**: owner-curated collections (gated) and user data (empty states).
- **`## Decisions`** — a persisted view preference, a layer added to the ladder, a template allowed a different measure, stat tiles kept, an existing design's divider, radii, control height or line weights kept against the preset.
- **Proposed roles** for a job with no row — a rail width, a frame width, a toast layer.

## Checklist

- [ ] Prose sits at one shared measure; no paragraph over two lines leaves it.
- [ ] Gaps group: inner smaller than outer, the heading pair in ratio, one gap per relation.
- [ ] Content sits on the page; the quietest device holds each group; figures in one hairline row.
- [ ] Every section boundary shows under a squint, from the divider table, one device per kind.
- [ ] Regions are filled; prose and forms keep their measure; a flow's steps share one width.
- [ ] One frame, one gutter, equal side insets; sibling lists and a form's parts share edges.
- [ ] Rails anchor to the content's frame; fixed chrome has clearance on every template.
- [ ] A filled row's fill hangs past its text, which stays on the column's edge.
- [ ] Multi-line rows centre their parts; no dead indents; icons centre on their text.
- [ ] One corner character per screen; siblings share a radius; nested corners share a centre.
- [ ] Controls side by side take the control height and one fill; none outgrows its text.
- [ ] Lines weigh by job; no divider outranks its edge; a frame matches its dividers.
- [ ] Every layer is on the ladder; catchers sit below what they dismiss; the skip link is on top.
- [ ] Components fork on interaction, not arrangement; size and count are separate.
- [ ] Regions respond to their own width, at breakpoints named for what changes.
- [ ] Anything hidden to save room comes back on every input; a rail that doesn't fit becomes a disclosure.
- [ ] View choices reset unless a reason is named; the switch keeps the reader's place.
- [ ] Grids look deliberate at 1, 2 and n items; empty curated collections disappear.
- [ ] Collapsed content stays in the document, out of sight and out of the focus order.
- [ ] Landmarks, heading levels, the skip link and jump offsets follow the structure.
- [ ] Every target meets the pointer's minimum; touch targets keep their gap.
- [ ] Frequent actions sit where the eye is; nothing destructive in a corner.
