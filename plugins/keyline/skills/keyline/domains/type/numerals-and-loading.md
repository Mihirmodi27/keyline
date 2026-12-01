# Numerals and loading

Two things nobody notices until they break: figures that hold still, and fonts that arrive without moving the text. On the web, the figure settings are in `reference/web/type/text.md` and loading in `reference/web/type/loading.md`.

## Figures

Digits come four ways, from two independent choices.

| | Proportional | Tabular |
|---|---|---|
| **Lining** (cap height, uniform) | Headlines, display numerals, a number in a UI label | Tables, prices, timers, dates in a column — the default for interfaces |
| **Oldstyle** (ascend and descend like lowercase) | Numbers in running prose, in an editorial system whose family has them | Rarely: aligned figures in a book-like table |

Two more features earn their place: a slashed zero, on IDs and codes and anything where O and 0 can meet, and true fractions where the family draws them.

### Where tabular is mandatory

- **Any column.** Prices unaligned on the decimal can't be scanned; the eye reads the column's shape first.
- **Anything live.** A clock, a countdown, a counter, an upload percentage, a ticker. Proportional digits change width, so the row twitches every update and the rest of the line jitters.
- **Dates and times in lists** — an experience list, a changelog, a log. Ranges that don't line up look unfinished.
- **Ordered-list markers past nine.**

Proportional figures are right in a running sentence, where tabular spacing opens odd gaps around a 1, and in display numerals, where those gaps show at size.

### Global or scoped

Where tabular figures are switched on is the numerals dial. Scope it to elements even where nearly every number aligns: some families' tabular feature also changes punctuation, and set everywhere it disturbs text that has no figures in it.

### Check the family has it

Without tabular figures, a family renders proportional digits and throws no error. Test the rendered text, not the specimen: four ones and four zeros set tabular must come out the same width. If they don't, set `type.data` in the mono or a sibling family that has them, and record the decision.

Aligning a numeric column — numbers right, decimals fixed, units in the header, a real minus, totals by weight — is the lists-and-tables pattern's.

## Loading

`type.font-arrives-in-place` in practice: as few files as cover the weights it allows; only what the first frame needs on its critical path; every face given a stand-in measured to match it; and all three tuned for the frame the law says costs most, not the average page. A display face is the extreme case: `domains/type/display-tier.md`.
