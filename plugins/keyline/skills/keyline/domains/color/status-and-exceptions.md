# Status colours and chromatic exceptions

A status colour says *"what state is this in?"* from a small, fixed vocabulary; a hue family says what a thing is, where it lives or who; an exception asks *"may this element announce itself?"* and has to earn it. Each colour has exactly one of those jobs, written down (`color.every-hue-has-a-job`). Mixing them grows the palette: a success green ends up on a "new" badge because it was there. Whether a project needs a status palette at all is the status palette dial.

## The pair, and what each half must pass

Each status role is a **foreground** and a **background tint**, both re-picked per theme (`color.status-hues-mean-status`).

| Half | Job | Must clear |
|---|---|---|
| Foreground | The marks and words `color.status-hues-mean-status` gives the status | The text floor on `surface.page`, on its own tint, and on any surface a status row can sit on (`surface.hover` in a table) |
| Background tint | The banner, the toast, the row, the field's fill | Reads as a surface, not a highlighter — about the `surface.hover` ratio against the page, with a little chroma |

A **solid** fill — a destructive button — can often reuse the foreground: in light, a foreground at 4.5:1 on white gives white text 4.5:1 on it; in dark it takes dark `text.on-accent`-style text. Named separately: `status.danger.solid`.

In `DESIGN.md`: `status.danger.fg` and `status.danger.bg`, one row each, per theme.

### The status marker, chosen once

Which marker shows a state, what each is built from and where each fits: the status marker choice and its note in `domains/color/guide.md`. The shape glyph each status takes is in the signals table below. Where a raw status word should become the marker, and how states read in a table row: `domains/patterns/states-and-notifications.md` and `domains/patterns/lists-and-tables.md`.

Destructive rows in a menu — red ground, not red decoration — are the destructive pattern's: `domains/patterns/dialogs-and-destructive.md`.

## Deriving the four

1. **Hues.** Danger around OKLCH h 25, warning around 70 (amber, not yellow), success around 150, info around 250. Keep each at least ~40° from the `accent` and `focus` hue; an info that collides takes the accent's hue and loses its token, or drops colour — information rarely needs one.
2. **Light tints.** L 0.965, chroma 0.015–0.02; push chroma until the script reports clipping, then back off.
3. **Light foregrounds.** Chroma 0.10–0.12; solve lightness for the tertiary target against the *tint*, which is darker than the page and so the worst surface.
4. **Dark tints.** L 0.25, chroma about 0.035 — tinted, not darkened, so the banner doesn't punch a hole in the page.
5. **Dark foregrounds.** Chroma about 0.11; solve against the dark tint, then check against the lightest surface a status can sit on.

**Amber, not yellow:** no yellow foreground at usable chroma clears 4.5:1 on white — by then it is brown-olive. An insisted-on yellow warning becomes the *tint*, with an amber or near-black foreground.

### Harbour's status set

From `domains/color/deriving-a-ramp.md`; foreground on page / own tint / `surface.hover`:

| Role | Light fg | Light bg | Ratios | Dark fg | Dark bg | Ratios |
|---|---|---|---|---|---|---|
| `status.danger` | `oklch(0.53 0.12 27)` | `oklch(0.965 0.015 27)` | 5.60 / 5.04 / 4.93 | `oklch(0.66 0.11 27)` | `oklch(0.25 0.035 27)` | 5.85 / 4.95 / 5.02 |
| `status.warning` | `oklch(0.52 0.1 70)` | `oklch(0.965 0.02 70)` | 5.63 / 5.08 / 4.95 | `oklch(0.66 0.11 70)` | `oklch(0.25 0.035 70)` | 6.01 / 5.06 / 5.17 |
| `status.success` | `oklch(0.51 0.12 150)` | `oklch(0.965 0.02 150)` | 5.44 / 4.95 / 4.78 | `oklch(0.64 0.11 150)` | `oklch(0.25 0.035 150)` | 5.95 / 4.93 / 5.12 |
| `status.info` | `oklch(0.52 0.12 250)` | `oklch(0.965 0.015 250)` | 5.50 / 4.97 / 4.83 | `oklch(0.65 0.11 250)` | `oklch(0.25 0.035 250)` | 5.93 / 4.97 / 5.10 |

Info at 250 sits 55° from Harbour's teal accent at h 195, so an info banner never reads as a focused button.

## The non-colour half of every signal

Name the carrier for each status and interactive state (`color.state-not-colour-alone`):

| Signal | Carrier that survives without colour |
|---|---|
| A field in error | A message below it, in words, tied to the field so it is announced with it; a glyph; the edge change is the third signal, not the first. Their colour is `color.status-hues-mean-status`'s |
| A status banner | A distinct glyph *shape* per status (a cross, a triangle, a tick, an "i"), and a lead word — "Error", "Saved" |
| A work item's state | A glyph whose shape moves with the work: empty ring, dashed ring, half, three-quarters, filled check; a cross for cancelled or failed, a "!" for blocked |
| Priority | Bars, filled from one to three |
| A toast | The same, and announced as it appears |
| The current item | Its mark from the current location dial, and announced as current |
| A selected row | `surface.selected` *and* a check, a rule or a bar at the edge |
| A disabled control | The carriers `color.disabled-means-unavailable` names; how far its contrast drops is the disabled control dial |
| A read, done or archived row | A weight, a dot or a glyph, never a greyed title |

The markup for each, on the web: `reference/web/color/signals.md`.

## Done, and where the reader is

The completed states dial, decided by whether completion is the news:

| The list is… | Done looks like | Why |
|---|---|---|
| A sequence the reader passes through: setup steps, passed checks, a wizard | An ink check on a neutral circle | Completion is expected; the pending item is the only news, and a column of green ticks outshouts it |
| Work people open to see what got done: a task board, a review queue | `status.success` on a filled check | Completion is what they track. The glyph's shape already says done, and late or failed items take warning or danger, so the eye still finds what needs a person |

The second row reverses the first on purpose. Record which lists take which row under `## Decisions`, so the next audit doesn't "fix" one into the other. Checkboxes and switches are the repeated checkboxes dial's, and expressive's done colour is the completed states dial's.

Where the reader *is* in the interface is `color.one-current-item`. "Today" on a timeline or calendar is wayfinding (`color.one-hue-acts`; the timeline pattern, `domains/patterns/timelines-and-calendars.md`).

## Hue families: colour with a job

Where the reader sorts by kind, place or person at a glance, each question gets its own family, and no family answers another's.

| Question | Family | Takes the colour | Never |
|---|---|---|---|
| What is it? | `exception.type.<name>`, one per record type | Its icon, its tag, its chart bar | Text, a state, a whole row |
| How is it doing? | `status.*` | What `color.status-hues-mean-status` gives it | A kind, a place, anything merely live |
| Where does it live? | `exception.area.<name>`, one per folder, area or project, picked from the record's id | Nav icon, breadcrumb step, page-title icon | Text, a state |
| Who? | `exception.person.<n>`, a fixed set assigned from the person's id, available in every preset | Avatars only, as a solid fill; an avatar is never white | Names, rows |

- **Marks only** (`color.every-hue-has-a-job`).
- **No crossing.** A late task's type icon keeps its hue; the status glyph beside it turns. Where a family hue falls near a status hue or the accent, move its lightness or chroma until it can't be read as one, and never reuse a status value.
- **A key where it encodes.** A family the reader must decode gets a legend or a label on the mark (`color.encoding-has-a-key`).
- **A brand avatar is not a family.** One shared brand treatment is identity, and it reads as the product; when a person family joins it is the avatars and records dial's note.
- **Muted is fine for people.** When a person family is needed and the hues near the accent and the status colours are ruled out, leaving one that clips, lower the chroma rather than force a saturated hue. Avatars and other "who" marks only need telling apart.
- **Measured and re-picked like any needed mark** (`color.contrast-holds-on-the-worst-ground`, `color.themes-are-re-picked`): `contrast.mjs --min 3` on each ground.
- **Listed.** Under **Exceptions** in `DESIGN.md`, each family with its question, its members and its marks: "`exception.area.*` — where a record lives. Nav icon, breadcrumb step, page-title icon. Never text, never state."

## Chromatic exceptions

### The test

**Content, or the interface speaking about it?** An offer ("the short version?"), a way in, a warning before the reader begins is a category the eye is entitled to find quickly, and most pages have very few. The Glass preset's "short version" panel is the interface asking whether you want three lines instead of three thousand words; its colour is a gradient edge and a single accent mark, and the summary inside stays in the page's ink.

Reasons that can't spread name a category with one member: "it's the only offer on the page", "it's the one call to action in the flow", "it's the live indicator, and only one thing is ever live". Reasons that can, and will: "it's important", "it's new", "it's premium", "it's the brand colour", "the page felt grey".

### Containment

Only the mark takes the colour (`color.every-hue-has-a-job`), re-picked per theme (`color.themes-are-re-picked`), from its own named tokens, `exception.<what-it's-for>-*`, so nothing borrows them by accident.

### Counting

Within the dial's allowance, an expressive palette still names each hue's place: "coral only on section backgrounds in the pricing band", "violet only on the one hero illustration". A hue without a written place is an uncounted exception. What weight, position and space can't make findable is usually what must be found before reading starts.

### Live, and AI at work

A live or recording state is not danger (`color.status-hues-mean-status`): it is the brand's, named `exception.live`. A product's one gradient, if it has one, means AI working now, named `exception.ai-live`, and AI-made content is marked by a small accent glyph, never a coloured bubble. The recipes for all three are the agent pattern's: `domains/patterns/agents-and-drafting.md`. Their stops and tints are re-picked per theme like any colour.

### When the brand hue is also a status hue

Chosen once at `init`; the options and why the status usually moves are the guide's choice of that name and its note. Moving the status means re-deriving its hue (Deriving the four, above) and re-measuring it.

### The accent is not an exception

It is the one planned colour, its jobs set by the dial; `color.focus-is-findable` covers the ring it can hide when over-spent.

## Chart palettes

Categorical series colours are neither status nor exception and need their own method: distinguishable in colour-vision deficiency, legible in both themes, ordered. Never borrow status foregrounds: a red line reads as "error" whatever it measures (`color.status-hues-mean-status`). The one overlap: series that *are* a family's members, such as record types, take that family's hues, since they answer the same question. Which series takes the accent and which steps back, and how a picked segment highlights, is the dashboard pattern's (`domains/patterns/dashboards.md`).

The ordered set, `chart.series.<n>`: start from the accent hue and step round, each hue at least ~40° from the status hues, alternating lightness so neighbours still part in greyscale and colour-vision deficiency. Every series clears 3:1 on the chart's surface in each theme, re-picked per theme like any accent. Past six or seven, group the tail as "Other" in a neutral; a legend nobody can match isn't a palette (`color.encoding-has-a-key`). A comparison series is the dashboard pattern's (`domains/patterns/dashboards.md`); a sequential fill takes one hue, light to deep. Record the set in `DESIGN.md` `## Colour` with its order.
