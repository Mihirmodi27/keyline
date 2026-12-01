# Lists and tables

A collection is most of a working product: tasks, requests, members, invoices, files. It is scanned far more than it is read, compared row against row, and opened every day, so every row must say the same things in the same places, and the view must show the work the way it moves.

Applies `patterns.one-role-one-style`, `patterns.each-fact-once`, `patterns.few-choices-up-front`, `patterns.nothing-shown-done-early`, `patterns.reachable-without-a-pointer`, `layout.content-on-the-page`, `layout.lines-weigh-by-job`, `layout.fills-hang-past-the-text`, `layout.fork-on-interaction-not-arrangement`, `layout.view-choices-reset`, `color.status-hues-mean-status`, `type.aligned-numbers-are-tabular`, `type.cut-text-reads-in-full`.

## Chosen once

| Choose at init | Options |
|---|---|
| First view of a list | a table, other views behind a toggle · the view the content's shape suggests |
| Table header style (`table.style`) | framed · group bar · unframed |

## Rules

### Each collection gets the view its work needs

*Was patterns law 10.*

**Items that move through stages get a board whose columns run in the order work moves, items placed in time get a week board, items compared on many fields get a table, and items browsed by place get a grid of places; which of these opens first is chosen once.**

The board makes the state of the work the layout; a list makes it a column to sort by. Under the first choice the table opens every list, and the board, cards or calendar sit behind a toggle as the second view; under the second, the view the content's shape suggests opens, and the list stays as the second view of the same items:

| The items… | By shape | Second view |
|---|---|---|
| Move through stages (to do → in progress → review → done) | Board, columns in the order work moves | List, grouped by status |
| Happen at a time (visits, meetings, deadlines) | Week board (`domains/patterns/timelines-and-calendars.md`) | List, grouped by day |
| Are compared on many fields (members, invoices) | Table | — |
| Are browsed by place (folders, projects) | Grid or list of places | — |

A request list is a table only, under either choice, and a collection that doesn't move — a directory, an archive — gets a list and no board. The views share data, filters, sort, rows and the row menu, and differ only in their container (`layout.fork-on-interaction-not-arrangement`): a filter set on the board is still set on the list. Boards and repeated objects are one component across every page (`patterns.one-role-one-style`).

### Board columns run in the order work moves

**A board's columns run in workflow order, each headed by its status glyph, its name and its count; a column the work skips still shows, and the done column sits last and may collapse.**

A board that drops an empty column reads differently from one day to the next. The glyph's shape carries the state (`color.state-not-colour-alone`), and status changes by drag and by the row menu's keyboard path (`patterns.reachable-without-a-pointer`).

### A page worked daily remembers its view

**On a page the reader works from daily, the view and span they chose are remembered for that page, not across the product, with the switch always visible in the page's header; a page whose job is one view is pinned to it.**

A view choice about a collection resets on arrival (`layout.view-choices-reset`); this is the exception that law names. The reader set the tasks board deliberately and the meetings list deliberately, so each page keeps its own. A pinned page — folders that open on folders, a calendar that opens on this week — can still be switched for a visit; it just isn't remembered. Whether a preset remembers at all is the view memory dial; list the remembered and pinned pages in `DESIGN.md` under `## Patterns`.

→ On the web: `reference/web/patterns/lists-and-tables.md`.

### One table style, one table component

**Every table in the product is one shared component in the one header style chosen for the product, with one row height, row hairlines only and no column rules, one row hover, and header labels in the primary text tier.**

One table style per product is `layout.content-on-the-page`'s. The style follows what the product's tables mostly hold, and is chosen once as `table.style`:

| Style | Built as | For |
|---|---|---|
| Framed | A hairline frame at the card radius, a plain header row on the surface colour, hairlines between rows only | Dense data people scan and compare |
| Group bar | Rows under a group bar — chevron, name, count, add — that heads each group | Grouped lists, where the bar is the group's heading |
| Unframed | No frame; a hairline under the header, a divider-coloured hairline between rows | Short lists inside a page section, read more than scanned |

An editorial page usually takes the unframed style, its first column flush with the heading above, so the table's edge is the text's edge. A framed table's frame and row hairlines are one drawing (`layout.lines-weigh-by-job`). The row hover is the motion guide's hover indicator dial, its timing the motion guide's too; it moves nothing (`motion.hover-keeps-layout`), and its fill hangs past the text (`layout.fills-hang-past-the-text`). Row height and paging are the table dials. A card's heading borrows this header: the depth guide's card heading dial.

### One group bar

**A group heading in a product's list is one shared bar — a tinted band holding a chevron, the group's name, its count and an add action — sticky under the header row while its group scrolls.**

The tint is earned by being a control: it opens, closes and adds. A tinted strip behind a heading that does none of this is decoration. Its height is the group bar dial.

### Long lists fold into summarised groups

*Was patterns law 8, in part.*

**A long list groups into collapsed bars, closed by default, each with a summary of what the reader would open it to check, and a search opens every group it matches.**

```
▸ Admins        3 of 12 with access
▸ Members       9 of 12 with access
▸ Guests        0 of 4
```

The summary answers the question the reader came with, so most groups never need opening (`patterns.few-choices-up-front`). A search highlights the match; what clearing it restores is `domains/patterns/filters-and-toolbars.md`'s.

### A row's second line says what it is and where it's from

*Was patterns law 2, in part.*

**Under a title, the second line names the record's kind and origin in the product's own nouns — "Task from Riverside", "Note from site walk" — never an event ("Issue added to Riverside"), with time, owner and status in slots of their own.**

The title says which one; the reader's next questions are what kind and from where, and those let them triage without opening it. Event phrasing describes something that happened to the record once, in a verb nobody filters by, and often swaps the noun (`patterns.one-voice`). The formula is `{kind} from {origin}`:

| Instead of | Write |
|---|---|
| Issue added to Riverside | Task from Riverside |
| Created by voice note on 3 Mar | Note from site walk |
| New item in Inbox | Request from Northgate |
| Riverside · Task · Open · 2h ago · Sam | Task from Riverside — status as a glyph, time and owner in their own slots |

- **Kind** comes from the glossary. If the list holds one kind only, drop it: "From Riverside".
- **Origin** is where it came from or lives — a project, a meeting, a person, a source — whichever the reader sorts by.
- **No verbs of history** ("added", "created", "moved"): the moment is already in the time slot.
- **No status in the sentence**: status has its marker.

The title stays the strongest line in the row (`type.size-follows-rank`).

### A value every row shares is said once

**A column or tag with the same value on every row is dropped, and the value is said once under the title ("All in Riverside").**

A column of identical values is read on every row and tells the reader nothing after the first (`patterns.each-fact-once`).

### One thing per cell, one line per row

**A table cell holds one thing and a row one line: a status is its marker alone, a date is the date alone, and sub-text goes to a disclosure on hover, focus and tap, not a second line.**

A second line in some rows makes rows of two heights and a column that can't be scanned. What is cut short reads in full (`type.cut-text-reads-in-full`).

### A marker sits on its title's line

**A pill or marker sits on its title's line, never on a line of its own, and quiet detail goes to the row's far side.**

A marker on its own line doubles the row's height to say one word; the row's far side has room for the detail that needs none of the title's attention.

### A row of tags shows what fits, then +N

**Tags wider than their card or cell show those that fit, then a "+N" chip that shows the rest on hover, focus and tap; a row of tags never wraps to a second line or fades out.**

Wrapping makes one card taller than its neighbours, and a fade hides tags without saying how many. The count says there is more and how much (`type.cut-text-reads-in-full`).

### A state inside a dense row is text with a glyph

**Inside a dense table row, a state such as severity or a due time is coloured text with a glyph, not a pill; a pill appears only where the state stands alone.**

A row is dense when it sits at the table row dial's height or less, in a table or list of many rows; a card, or a row standing on its own, isn't. A pill in every row of a dense table outweighs the title it qualifies. It is the colour guide's coloured-text-with-a-glyph marker, the form `status.marker` takes inside a dense row (`color.status-hues-mean-status`).

### Rows read by marks, not sentences

**A row turns sentences into marks: a word naming a kind becomes a pill, who, where and when share one icon-led meta line, counts and states become toned markers, and only what matters now shows while the rest folds.**

A row of sentences has to be read; a row of marks is scanned. Every mark still carries a word or a definition the reader can reach (`color.encoding-has-a-key`).

### Numeric columns align

**Numbers align right and text left, each header with its column; a numeric column shows one number of decimals, its unit in the header, a sign in its own column, a true minus for negatives, and totals set apart by weight, not size.**

Numbers are compared by place value, so they line up on their last digit, in tabular figures (`type.aligned-numbers-are-tabular`). 12.5 above 3.25 misaligns even in tabular figures; show both to two places. "Amount (GBP)" over bare figures beats a currency sign pushing each row's digits out of line; a sign that must sit in the cell gets its own column or a figure-width space. A hyphen is narrower and lower than a minus, and misaligns negatives by a hair. A totals row in a larger size breaks the column's rhythm; the strong weight separates it.

### A dense table steps its text down together

**A dense table may set its interface and data text a step smaller, both together and never one alone.**

A ledger or a log fits more by stepping down, but a row whose figures sit at one size and its labels at another loses its shared baseline rhythm. The sizes are the type guide's (`type.sizes-belong-to-roles`).

## Checklist

- [ ] Each collection opens on the view chosen once; boards run in workflow order; the second view shares everything but the container.
- [ ] Board columns: glyph, name, count; skipped columns still show; done last.
- [ ] A daily page remembers its own view; pinned pages keep their default; the switch is always visible.
- [ ] One table component in the one chosen style: one row height, row hairlines only, one row hover, header labels in the primary tier.
- [ ] One group bar: chevron, name, count, add; sticky; the tint earned as a control.
- [ ] Long lists fold into summarised groups; search opens every match.
- [ ] Second lines say kind and origin; time, owner and status in their own slots.
- [ ] A value every row shares is said once, above.
- [ ] One thing per cell, one line per row; sub-text behind a disclosure.
- [ ] Markers sit on their title's line; quiet detail to the far side.
- [ ] Tags show what fits, then a +N chip with the rest; never a second line or a fade.
- [ ] States in dense rows are coloured text with a glyph.
- [ ] Rows read by marks, not sentences.
- [ ] Numeric columns align right, one precision, units in headers, true minus, totals by weight.
- [ ] A dense table steps interface and data text down together.
