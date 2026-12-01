# Forks, gating and disclosures

The worked method behind `layout.fork-on-interaction-not-arrangement`, `layout.regions-respond-to-their-own-space`, `layout.every-affordance-has-a-way-back`, `layout.view-choices-reset`, `layout.deliberate-at-every-count` and `layout.collapsed-content-stays`. The code for each section, on the web: `reference/web/layout/adaptive.md`.

## The fork test

**Does the interaction model change, or only the arrangement?**

| Change | Kind | Tool |
|---|---|---|
| A grid goes from one column to three | Arrangement | Breakpoint |
| A hover card sits below its row on narrow screens, beside it on wide | Arrangement | Breakpoint — only position moves |
| Padding shrinks, a row wraps, a sidebar stacks above content | Arrangement | Breakpoint |
| Navigation revealed on hover and collapsed on scroll, versus opened by tap into a sheet | Interaction model | Two components |
| A sticky table of contents in the margin, versus a one-line disclosure above the article | Interaction model | Two components |
| A data table with column resizing and row hover actions, versus a stacked card list with a swipe or a menu | Interaction model | Two components |

When it forks, **share the data and the row rendering; fork the container**: destinations, tree, item component and the preferences they read live once, and each container owns only how they are revealed and dismissed. Where both can be present at once and the width decides which shows, both stay in what was served and the swap costs nothing.

**The synchronisation hazard.** Two mounted presentations each holding a copy of some state disagree once the width crosses the breakpoint — a preference toggled in the desktop panel shows stale in the mobile sheet. Have the longer-lived one re-read the stored values as its panel opens or, once more than one value is involved, lift the state into a store both subscribe to.

## The touch audit

For every hover behaviour, write down what a touch reader gets; "nothing" is a bug unless it is purely decorative (`layout.every-affordance-has-a-way-back`, which also says where the capability check goes).

| Hover behaviour | Touch equivalent |
|---|---|
| A tooltip naming an icon | A visible text label |
| A settings panel opened on hover | A row in the menu sheet |
| Row actions revealed on hover | A persistent overflow button, or a long-press menu |
| A detail card beside a row | The same card below the row, or on the row's own page |
| Sub-text shown on hover | The row's own page, or the text on a second line where touch is primary |
| A decorative lift on a card | None — the card is still a link; the lift is still gated |

## Breakpoints from content

The decisions that fail as you resize (`layout.regions-respond-to-their-own-space`) are things like the rail no longer fitting beside the column, the three-up grid's cards dropping below a readable width, the inspector squeezing the content under its minimum: `bp.rail`, `bp.grid-3`, `bp.inspector`, each recorded with why it sits there.

### On the region, inside a shell

The case behind the law: a list and detail view split on the window's width showed both panes at a width where, with the sidebar open, the detail had about 150px. Measured on the panel, the list is clamped so it yields first, and the detail's actions shrink to icons that keep their tooltips. Region breakpoints are named like any other (`bp.split`, `bp.detail-rail`).

### Size and count are separate

Size and count are `layout.fork-on-interaction-not-arrangement`'s two decisions. Treat them as separate tokens — an item width and a column count — so one can't move the other by accident.

## Reader-chosen views

### Whether it persists

| Preference about… | Examples | Persist? |
|---|---|---|
| The reader | Theme, sound, reduced motion, density | Yes |
| A thing they were looking at | Grid versus list for a gallery, which tab of a spec was open | No — reset on arrival |
| A working setup the user built on purpose | A saved board view, a filtered table with a name | Yes, as a named, visible object, recorded under `## Decisions` |
| How they work a page they return to daily | Board or list for the task page | `domains/patterns/lists-and-tables.md` |
| A default that is the point | A folder view that always opens on its folders | No — the default wins even where the page's other choices persist |

A saved view escapes `layout.view-choices-reset` because it is visible and named.

### Which views a collection gets

Which second view shows how a collection moves — a board, a week board — is `domains/patterns/lists-and-tables.md`'s. A collection that doesn't move — a directory, an archive — gets a list and no board.

### Carry the position across

The item nearest the middle (`layout.view-choices-reset`) is found before the outgoing view leaves. Tiles at their content's own aspect ratio, not a uniform box, crop nothing, don't shift on load, and let one item move between layouts undistorted; the transition belongs to the motion guide.

## Content gating

**One flag, every consumer** (`layout.deliberate-at-every-count`). Where the framework makes each file a route, the gate moves into the page and a catch-all sends everything else somewhere real. Keep the list of enabled routes even where the router ignores it: the sitemap, metadata and navigation still need to know which paths exist, because that is content and the router is one consumer.

**Grids at every count.** The one or two items the law keeps item-sized sit centred in a three-up grid.

## Disclosures

Prefer the platform's native disclosure: keyboard behaviour, expanded state, find-in-page (a browser opens a closed one to reveal a match) and support without scripts come free. Where a custom animation rules it out, collapse without removing (`layout.collapsed-content-stays`): sized to nothing, with its focus order and assistive-technology state coming back together on open. Genuinely expensive means a heavy chart or a video.
