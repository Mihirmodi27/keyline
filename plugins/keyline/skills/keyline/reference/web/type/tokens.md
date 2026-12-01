# Type tokens on the web

How the type ladder becomes code on the web: tokens in CSS, Tailwind or a JS theme, the unit they're written in, tracking, inputs on touch screens, and the `tailwind-merge` trap. The laws are in `domains/type/guide.md`; the ladders themselves in `domains/type/ladders.md`.

## Writing the ladder as tokens

Tailwind v4 takes the roles in `@theme` as `--text-*` and `--font-weight-*`, with leading as `--text-*--line-height`; v3 under `theme.extend.fontSize` as `[size, { lineHeight, letterSpacing }]` tuples; a JS theme as a `typography` object keyed by role names. Name the tokens for roles (`--text-ui`, `--text-meta`), never for sizes (`--text-13`).

The worked product ladder from `domains/type/ladders.md` (the fictional invoicing app), in tokens:

```css
:root {
  --font-sans: "Tally Grotesk", "Tally Grotesk Fallback", system-ui, sans-serif;
  --font-mono: ui-monospace, "SF Mono", Menlo, Consolas, monospace;

  --text-title: 1.25rem;    /* 20px type.title */
  --text-heading: 1rem;     /* 16px type.heading */
  --text-body: 0.875rem;    /* 14px type.body · type.subheading */
  --text-ui: 0.8125rem;     /* 13px type.ui */
  --text-meta: 0.75rem;     /* 12px type.meta · type.label */
  --text-code: 0.78125rem;  /* 12.5px type.code */

  --weight-regular: 400;
  --weight-strong: 500;     /* headings, column totals, <strong> */
}
body { font: var(--weight-regular) var(--text-body)/1.5 var(--font-sans); font-synthesis: none; }
.data, td, time, .figure, .count { font-variant-numeric: tabular-nums; }  /* product: every numeric element, not the root */
```

## Units

`type.text-scales-with-the-reader` holds on the web through the unit. Every preset writes sizes in `rem`, from a 16px root: 24 → 1.5rem, 20 → 1.25rem, 17 → 1.0625rem, 14 → 0.875rem, 13 → 0.8125rem, 12 → 0.75rem, 11 → 0.6875rem. A user's 20px root scales every step, which is the point.

`px` ignores the root size and follows only browser zoom: it is the ladder fixed against the reader's setting that the law asks to be recorded; Glass keeps one, by decision (`glass/type/scale.md`). Never mix the two.

A fluid size is a `clamp()` with a `rem` intercept beside the `vw` term, never `vw` alone; how to derive one is in `reference/web/type/display.md`.

## Tracking

Tracking is `letter-spacing` in `em`, never `px`, so it stays in proportion as the size changes (`type.tracking-corrects-size`). Capitals take positive tracking alongside `text-transform: uppercase`, set on the role, not on each instance.

## Inputs on touch screens

At narrow, touch-first widths, every `input`, `textarea` and `select` is at least 16px: iOS Safari zooms into a smaller field on focus. Raise only the field, only at those widths. Never `maximum-scale=1` in the viewport tag, which takes zoom from every reader.

## The `tailwind-merge` trap

`tailwind-merge` resolves conflicts by class group, and `text-*` is shared by size and colour. A name it doesn't know as a size — `text-label` — it files as a colour, so `cn("text-label", "text-muted-foreground")` keeps only the last and the size vanishes, with no error and no warning. Weights have the same trap: `font-strong` is filed as a family and loses to `font-sans`. Register the role names:

```ts
import { extendTailwindMerge } from "tailwind-merge";

export const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: ["title", "heading", "body", "ui", "label", "meta", "code"] }],
      "font-weight": [{ font: ["regular", "strong"] }],
    },
  },
});
```

Use the project's names, and keep the list beside the theme tokens so a new role is registered in the same edit. To check, pass a role size and a text colour through `cn()` in one component and read the computed `font-size`.
