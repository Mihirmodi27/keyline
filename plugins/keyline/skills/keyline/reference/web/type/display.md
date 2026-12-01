# The display tier on the web

The derivation of a display size is in `domains/type/display-tier.md`. This file measures its inputs in a browser and writes the result as a fluid size that still grows on zoom (`type.text-scales-with-the-reader`).

## Measuring the average advance

After the font has loaded, at the weight you will set, with real headline copy for its real mix of spaces, capitals and round letters:

```js
const ctx = document.createElement("canvas").getContext("2d");
ctx.font = `300 100px "Your Display Family"`; // the real weight; canvas can't read var()
const sample = "Invoices that chase themselves, so you don't have to";
const advance = ctx.measureText(sample).width / sample.length / 100; // em per character
```

## Writing the fluid size

The derivation gives a slope and an intercept between two viewports. The slope × 100 is the `vw` coefficient; the intercept, in px ÷ 16, is the `rem` term. From 47px at 375 to 92px at 1280 — slope 0.0497, intercept 28.35px:

```css
--text-display: clamp(2.9375rem, 1.772rem + 4.97vw, 5.75rem);
```

The `rem` intercept is what `type.text-scales-with-the-reader` needs. Keep the maximum within about 2.5 × the minimum, or a 200% zoom can't double the size inside the clamp.

The same headline in three families (960px at 20 characters, 343px at 14, between 375px and 1280px viewports):

| Family | `clamp()` |
|---|---|
| Condensed grotesque | `clamp(3.5625rem, 2.14rem + 6.08vw, 7rem)` |
| Neutral grotesque | `clamp(2.9375rem, 1.772rem + 4.97vw, 5.75rem)` |
| Wide serif | `clamp(2.5625rem, 1.55rem + 4.31vw, 5rem)` |

Where the responsive sizes dial makes title and section headings fluid, each is a `clamp()` with a `rem` intercept the same way, so the steps between them hold at every width.

## When the hero isn't the viewport

In a card, a split hero or a sidebar layout, set `container-type: inline-size` on the hero and use `cqi` where the formula uses `vw`, against container widths rather than viewports.

## Wrapping

`text-wrap: balance` on display and title; no `<br>`s; `&nbsp;` for a phrase that must not break (why: `domains/type/display-tier.md`, Wrapping).

## Optical size

For a variable family with an optical-size (`opsz`) axis, set `font-optical-sizing: auto` (`domains/type/display-tier.md`, Tracking at display sizes).
