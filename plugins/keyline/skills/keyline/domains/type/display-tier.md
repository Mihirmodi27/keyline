# The display tier

Only `expressive` has one: the single oversized headline on a landing or campaign page, read first and perhaps alone. This file derives its size and covers leading, tracking, weight, wrapping and loading at that size. Writing it as a fluid size on the web: `reference/web/type/display.md`.

## Why it isn't body × ratio

Every other role is sized against its neighbours; a display headline is read against **the space it fills**, holding a line of a certain length across a certain column. Taken from the body by ratio, it is timid in a wide hero or five lines on a phone. The inputs are the column and the headline, not the ladder.

## The derivation

**1. Decide characters per line.** Roughly 12–24, over two or three lines at most; under 12 every break is a design decision, over 24 it's a large paragraph. Pick a target for each end:

- widest: 18–24 characters (two lines of a 40-character headline)
- narrowest: 12–16 characters (three lines on a phone)

Use real headlines; from a CMS, the 90th-percentile length, not the average — the long ones break the hero.

**2. Measure the family's average advance**, in `em`, at the weight you will set. Grotesques run about 0.5–0.55em, condensed faces 0.4–0.45, wide faces 0.6 and over — but measure, after the font has loaded, with real headline copy for its real mix of spaces, capitals and round letters.

**3. Divide.** For each end of the range:

```
size = column width ÷ (characters per line × advance)
```

A 960px desktop column at 20 characters and 0.52em: 960 ÷ 10.4 ≈ 92px.
A 343px phone column (375px less two 16px gutters) at 14 characters: 343 ÷ 7.28 ≈ 47px.

**4. Interpolate, with a fixed intercept.** Between the width where the narrow column applies (`v₁`, size `s₁`) and the one where the wide column is reached (`v₂`, size `s₂`):

```
slope     = (s₂ − s₁) ÷ (v₂ − v₁)
intercept = s₁ − slope × v₁
```

From 47px at 375 to 92px at 1280: slope 0.0497, intercept 28.35px. The intercept is what keeps the size growing on zoom (`type.text-scales-with-the-reader`); a size from the slope alone tracks the window and nothing else.

**5. If the hero isn't the full width,** derive from the text column itself — a card, a split hero, a sidebar layout — against the container's widths rather than the window's. The display must still clear the display dial's gap; if the column can't hold that, widen the text column or stack the hero, rather than shrinking the display.

**6. Check the gap to the title** at both ends, against the display dial (against `type.heading` on a page with no separate title). Closer, it reads as "the title got bigger". If the gap is too small, lower the title rather than raising display: display is derived, the title is a choice.

### The same headline in three families

Column and character targets held constant (960px at 20 characters, 343px at 14):

| Family | Advance | Phone | Desktop |
|---|---|---|---|
| Condensed grotesque | 0.43em | 57px | 112px |
| Neutral grotesque | 0.52em | 47px | 92px |
| Wide serif | 0.60em | 41px | 80px |

A condensed face earns a larger size for the same line, a wide one a smaller; a ratio off the body would have given all three one number and broken two.

## Leading at display sizes

The display value in the headings leading dial is tight because the x-height makes a tight line box read generously, and at body leading a headline reads as separate lines, not one object. Before going below 1:

- **Accents and descenders.** Under 1, a line box can clip diacritics above and descenders below, especially in a hero that clips its overflow. Test with "Ågj" and a ringed capital.
- **Mixed scripts.** A headline that may be translated into a script with taller marks takes the top of the range.

## Tracking at display sizes

The tracking dial's display range, in proportion to the size so it scales with the fluid size; looser families and larger sizes take the tighter end. A variable family with an optical-size axis tightens and thins itself: let the axis work, and start at the gentle end.

Never give the title or heading display tracking "for consistency": tracking corrects for size, and the title is a different size.

## Weight at display sizes

`weight.display` is its own role because the right weight at 90px is rarely right at 20. Above about 48px a 400 looks heavy, and a 300 — illegitimate wherever text is read at length — belongs here; a heavy weight as brand voice is also defensible. Either way it is one weight, one job, never reused below the tier.

A separate `family.display` (the families dial) is for a register the text family can't carry — a wordmark's voice, a serif headline over sans text. One family, one role: in section headings, it makes two display tiers.

## Wrapping

Balance the lines, so a headline doesn't end in an orphan. No manual line breaks: right at one width, wrong at every other. A phrase that must not break gets a non-breaking space.

## Loading a display face

A display swap is the most visible there is: a two-line headline can become three and push the hero down. `type.font-arrives-in-place` applies with more force: the display file is on the first frame's critical path, its stand-in needs the vertical measurements as well as the width, and a dozen words need a small subset. On the web: `reference/web/type/loading.md`.

## Failures worth recognising

- **The phone wall.** Derived at desktop only, clamped at 64px minimum: a 40-character headline fills a phone with five lines.
- **The reflow.** No metric-matched fallback: the headline swaps, gains a line, and the call to action jumps 90px as the visitor reaches for it.
