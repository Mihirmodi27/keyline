# Dashboards

A home or overview page is the first thing a reader sees each day, and it has one job: tell them what needs them, then where things stand. A page that opens on a log of what happened, or on a grid of figures nobody acts on, spends the most-read screen in the product on nothing.

Applies `patterns.handoff-names-who`, `patterns.each-fact-once`, `patterns.slow-work-says-so`, `patterns.one-role-one-style`, `layout.content-on-the-page`, `layout.sections-show-their-boundaries`, `color.status-hues-mean-status`, `color.one-hue-acts`, `color.encoding-has-a-key`, `color.keep-the-brand`, `type.size-follows-rank`, `type.aligned-numbers-are-tabular`, `motion.hover-keeps-layout`.

## Chosen once

| Choose at init | Options |
|---|---|
| Dashboard shape | figures with their context, for a reader watching outcomes · status grouped by object, for an operator working many objects |

## Rules

### It opens on the reader's turn

*Was patterns law 12.*

**A home page opens on the one item waiting on the reader and the single action that moves it forward.**

The reader's first question is "what needs me?", and the answer is an item, not a summary: a queue's next case, a project's highlighted next step, a line saying what is waiting on them and who it came from (`patterns.handoff-names-who`). It takes the accent as the view's one "your turn" (`color.one-hue-acts`), and may carry the one finite loop that marks a waiting item (the motion guide's waiting-item loop dial).

### Overview, state and action items, not a log

*Was patterns law 12, in part.*

**After the reader's turn, a dashboard answers where things stand and what else needs the reader, and drops anything nobody acts on; its shape follows its reader, chosen once.**

A recent-activity feed nobody clicks is a column of noise beside the items that need a decision, and "recent activity" alone is not a dashboard. Who reads the page decides its shape (the dashboard shape choice):

- **A reader watching outcomes** gets figures with their context — a strip of a few figures, each with what it counts and how it compares — then the action items.
- **An operator working many objects** gets status grouped by object, each with its top few items by deadline; the metrics sit in a side panel opened on demand, on home only.

Sections part as peer regions (`layout.sections-show-their-boundaries`). A panel the product or its brief requires stays, however little it earns: make it earn its place, don't cut it (`commands/refine.md`).

### The essentials sit above the fold

*Was patterns law 12, in part.*

**The reader's turn, the figures and the action items sit above the fold; what scrolls is detail, and action items are never hidden behind tabs to keep the page short.**

A long page is fine. A page that hides what needs action to stay short moves the cost to the reader.

### The greeting briefs

*Was patterns law 19.*

**A page greeting states the count that needs the reader today — "Good morning, Sam. 3 tasks need you, 1 overdue" — with the figure that reports a problem in its status colour, and a greeting that says nothing is cut.**

"Good morning, Sam" alone takes the best line on the screen and spends it on nothing. A page title that says nothing the reader needs is replaced by the greeting, at section size, with its line beside it. The figure takes its hue only while it reports (`color.status-hues-mean-status`).

### Figures over a table filter it

**Where a strip of figures counts what the table below holds, each figure is also that table's filter: its count equals the rows it lights, and it shows when it is active.**

The strip itself is `layout.content-on-the-page`'s, each figure over a label naming what it counts; its size cap is `type.size-follows-rank`'s, including under a header bar's chrome title. A figure that filters is a control, reachable by keyboard and marked while pressed; its hover is the motion guide's card hover dial. A figure whose count and its rows disagree teaches the reader to trust neither. Where a recorded decision keeps boxed figures, the boxes stay quiet, with no more padding above than beside and no icon tile (the depth guide's icon tile dial). How each preset sets its figures is the figures dial.

### A chart earns its place at a glance

**A chart stays only if the reader can tell at a glance what it is for; one that needs studying is replaced by something legible — a figure, progress steps, a bar the reader can click to filter.**

A chart drawn because a dashboard "should have one" is decoration in the most valuable space on the page. A trend earns a chart when its direction is the news; a single value is a figure.

### The primary series takes the brand

**In a chart, the series the screen is about takes the accent at full strength and the rest step back to a near-surface grey; a picked segment or series highlights while the others dim.**

| Series | Colour |
|---|---|
| The one primary series | The accent — it is what the screen is about, so the brand stays on it (`color.keep-the-brand`) |
| Comparison, previous period, target | A near-surface grey, never a text tier; dashed or thinner where it shares an axis with the primary |
| A sequential fill (a heatmap, a density) | The sequential palette (`domains/color/status-and-exceptions.md`) |
| Three or more of equal standing | The ordered `chart.series` set (`domains/color/status-and-exceptions.md`) |

A bar is at least as wide as the gap to the next, so it reads as a bar and not a line.

### A scoped overview runs the same pipeline

*Was patterns law 12, in part.*

**An overview scoped to one project or team runs the product-wide overview's pipeline with its sources filtered, never a parallel query.**

Two queries for one view drift: a filter fixed in one, a status added to the other, and the project's overdue count stops matching the product-wide one for the same project (`patterns.each-fact-once`).

→ On the web: `reference/web/patterns/dashboards.md`.

### Settle it on a wireframe

*Was patterns law 12, in part.*

**Before a dashboard is built, a wireframe in boxes and words settles which few figures it shows and what each counts, which report a problem, what the reader does next from each action item, and what a new account with no data sees.**

Arguing about boxes is cheaper than arguing about a built page (`system/iteration.md`). A new account usually sees the action items offering the first action, not a strip of zeros.

## Checklist

- [ ] Home opens on the reader's turn and the action that moves it.
- [ ] After it, where things stand and what needs the reader, in the shape chosen once; no log nobody acts on.
- [ ] The essentials sit above the fold; action items never behind tabs.
- [ ] The greeting states today's count; its problem figure in status colour.
- [ ] Figures over a table filter it, match its row count and show when active.
- [ ] Every chart reads at a glance, or is replaced.
- [ ] The primary series takes the accent; the rest step back; a pick highlights.
- [ ] A scoped overview runs the product-wide pipeline, filtered.
- [ ] The page was settled on a wireframe, new-account state included.
