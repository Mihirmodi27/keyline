# Auditing type on the web

The searches and browser scripts behind the type guide's *Auditing existing code* and `domains/type/type-audit.md`. What to look for, and how to read it, is in those two; this file is how to find it in a web codebase and a rendered page.

## Searching the source

```sh
node <keyline>/scripts/scan.mjs . --ignore <prose and example dirs>
rg -o "text-\[[^\]]+\]|font-size:\s*[^;]+" src | sort | uniq -c | sort -rn
rg -o "font-(thin|light|normal|medium|semibold|bold|black)|font-weight:\s*\d+" src | sort | uniq -c
rg -n "italic|<i>|<cite|<blockquote" src
rg -n "tracking-|letter-spacing|uppercase|text-transform" src
rg -n "tabular-nums|tnum|font-variant-numeric" src
rg -n "@font-face|fonts.googleapis|font-display|size-adjust|next/font|fontsource" .
rg -n "dangerouslySetInnerHTML|v-html|innerHTML|\{@html|marked|remark|markdown-it" src
rg -n "truncate|text-ellipsis|line-clamp|text-overflow" src
rg -n "\d+(\.\d+)?vw" src
```

## The rendered inventory

Per route (reaching every one as `domains/type/type-audit.md` says), list every distinct text style and how often it appears:

```js
const seen = new Map();
for (const el of document.querySelectorAll("body *")) {
  const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
  if (!own || !el.getClientRects().length) continue;
  const s = getComputedStyle(el);
  const key = [s.fontSize, s.lineHeight, s.fontWeight, s.letterSpacing, s.textTransform].join(" · ");
  const hit = seen.get(key) ?? { count: 0, sample: el.textContent.trim().slice(0, 40) };
  hit.count++; seen.set(key, hit);
}
console.table([...seen].map(([style, v]) => ({ style, ...v })).sort((a, b) => b.count - a.count));
```

How to read it against the `## Type` table: `domains/type/type-audit.md`.

## Icons beside text

Flags an icon whose drawn height sits outside 0.9–1.15 × the text beside it, the tolerance around the icon beside text dial:

```js
for (const svg of document.querySelectorAll("svg")) {
  const host = svg.parentElement; if (!host?.textContent.trim()) continue;
  const text = parseFloat(getComputedStyle(host).fontSize), icon = svg.getBoundingClientRect().height;
  if (icon / text > 1.15 || icon / text < 0.9) console.log(Math.round(icon), "px icon beside", text, "px text", host);
}
```

The `svg` box is an upper bound on the drawn glyph (`type.marks-match-their-text`). Run the same check on count pills and badges against their label's line height.

## Inputs on touch

At a phone width, flag any `input`, `textarea` or `select` whose computed `font-size` is under 16px (`reference/web/type/tokens.md`, Inputs on touch screens). Check one form per template.

## Raw classes to roles

How to migrate: `domains/type/type-audit.md`. The usual classes, against the product ladder in `domains/type/ladders.md`:

| Raw value | Usually |
|---|---|
| `text-xs`, 12px | `type.label` or `type.meta`, told apart by tier |
| `text-[13px]` | `type.ui`, or `type.data` with tabular figures |
| `text-sm`, 14px | `type.body`, `type.subheading`, or a `type.ui` that drifted up |
| `text-base`, 16px | `type.heading`, or an input on touch |
