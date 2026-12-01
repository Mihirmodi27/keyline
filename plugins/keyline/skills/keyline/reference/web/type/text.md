# Setting text on the web

The CSS behind the type laws that touch running text: figures, emphasis, the reading container, quotes and lists, imported prose, and text cut short. The laws are in `domains/type/guide.md`; the platform-neutral method beside each section is named in it.

## Figures

For `type.aligned-numbers-are-tabular` (figures in general: `domains/type/numerals-and-loading.md`):

```css
font-variant-numeric: tabular-nums;                    /* digits share one advance */
font-variant-numeric: lining-nums tabular-nums;        /* for families that default to oldstyle */
font-variant-numeric: oldstyle-nums proportional-nums; /* prose, editorial only */
font-variant-numeric: slashed-zero;                    /* IDs, codes, anything with O and 0 */
font-variant-numeric: diagonal-fractions;              /* 1/2 → ½, where the family supports it */
```

Prefer it to the low-level `font-feature-settings: "tnum" 1, "zero" 1`: `font-feature-settings` is all-or-nothing, so a later rule setting one feature silently drops the others.

**Scope it** to the elements the numerals dial names (`td`, `time`, figures, counters), never the root: Inter's `tnum` widens the hyphen, so "Sign-ups" opens a gap (why scoping matters: `domains/type/numerals-and-loading.md`). Ordered-list markers take it too: `li::marker { font-variant-numeric: tabular-nums; }`, so item 10 doesn't shift its text.

**Check the family has it** (`domains/type/numerals-and-loading.md`), in the DOM, not a specimen (canvas can't apply `font-variant-numeric`):

```js
const probe = (s) => { const el = Object.assign(document.createElement("span"), { textContent: s });
  el.style.cssText = "font: 400 16px 'Your Family'; font-variant-numeric: tabular-nums; position:absolute";
  document.body.append(el); const w = el.getBoundingClientRect().width; el.remove(); return w; };
probe("1111") === probe("0000"); // false: the family has no tnum, and needs another plan
```

## Emphasis

For `type.emphasis-uses-existing-axes` (the mapping per preset: the italic, strong emphasis and citations dials in `domains/type/guide.md`). `<b>` and `<i>` take the strong and emphasis mappings. Two lines hold under every mapping:

```css
html { font-synthesis: none; }                     /* a missing style is a gap you see, not a smear you ship */
strong, b { font-weight: var(<weight.strong>); }   /* not the UA's 700 */
```

The mapping covers user-agent styles a global `em { … }` rule misses: `<cite>`, `<blockquote>`, `<b>`, `<th>` and `<address>` carry italics and weights of their own. Wherever italic is off, `cite` (and a quote's citation) needs `font-style: normal`.

## The reading container

One wrapper carries the register (`domains/type/prose-and-emphasis.md`, The container sets the register):

```css
.prose {
  font-size: var(<type.body size>);
  line-height: var(<type.body leading>);
  color: var(<text.primary>);
  max-inline-size: var(<measure.reading>);
}
```

## Quotes and lists

A blockquote's bar, when the bar is the whole signal:

```css
.quote { display: flex; gap: var(<space.tight>); }
.quote::before {
  content: "";
  flex: none;
  inline-size: 3px;           /* rule.emphasis */
  border-radius: 999px;
  background: var(<mark>);
}
.quote cite { display: block; font-style: normal; font-size: var(<type.meta size>); color: var(<text.tertiary>); }
```

A flex child, not `border-inline-start`: a border can't be rounded alone. With no vertical margin, flex's stretch runs it the full height, citation included.

List markers: `li::marker { color: var(<mark>); }`.

## Imported prose

For `type.imported-text-joins-the-ladder`: style by element inside one scoped class, each element mapped onto an existing role (the mapping and what it must get right: `domains/type/prose-and-emphasis.md`).

```css
.prose-imported { font-size: var(<type.body size>); line-height: var(<type.body leading>); }
.prose-imported > :first-child { margin-block-start: 0; }
.prose-imported h1,
.prose-imported h2 { font-size: var(<type.heading size>); line-height: var(<type.heading leading>);
                     letter-spacing: var(<type.heading tracking>); font-weight: var(<weight.strong>); }
.prose-imported h3 { font-size: var(<type.subheading size>); font-weight: var(<weight.strong>); }
.prose-imported h4 { font-size: var(<type.meta size>); font-weight: var(<weight.strong>);
                     color: var(<text.secondary>); }
.prose-imported code { font-family: var(<family.mono>); font-size: 0.875em; }
.prose-imported pre,
.prose-imported .table-scroll { overflow-x: auto; }
.prose-imported table { font-size: var(<type.meta size>); font-variant-numeric: tabular-nums; }
.prose-imported li::marker { color: var(<mark>); font-variant-numeric: tabular-nums; }
```

Find every injection point first: `dangerouslySetInnerHTML`, `v-html`, `innerHTML`, `{@html}`, and every Markdown renderer (`marked`, `remark`, `markdown-it`). Wrap each `<table>` in a scrolling element at render time, since a bare `<table>` can't scroll itself. `<dl>`, `<kbd>` and `<sup>` fall through to the browser unless they're mapped.

## Text cut short

For `type.cut-text-reads-in-full`, each option of the cut text dial:

| Option | CSS |
|---|---|
| Wrap to a second line, then cut | `display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden;` |
| Fade out at the end of one line | `white-space: nowrap; overflow: hidden; mask-image: linear-gradient(to right, #000 calc(100% - 2em), transparent);` |
| An ellipsis | `white-space: nowrap; overflow: hidden; text-overflow: ellipsis;` |

Apply the fade only when the text overflows (measure `scrollWidth > clientWidth`, or a container query on a known width), or every short name fades too. A `title` attribute alone doesn't satisfy the law: it never shows on keyboard focus or on touch. Use the project's tooltip, opened on hover and on focus, and on tap either the tooltip or the full text expanded in place; give the cut element the full text as its accessible name.
