# Loading fonts on the web

How `type.font-arrives-in-place` holds on the web: where the files come from, which ones load, and a fallback that takes the face's measurements so a swap moves nothing. The law is in `domains/type/guide.md`.

## Self-host

A third-party font service means a DNS lookup and TLS handshake for the stylesheet, then again for the file host, before the font is requested. `preconnect` shortens that but can't remove it: you still wait on a stylesheet from one origin to learn a file URL on another. Self-hosted, the file rides the HTML's connection and can be preloaded from the first byte. Framework loaders do this at build time — `next/font`, `@nuxt/fonts` — and `@fontsource` packages for any bundler; otherwise, serve the files with the static assets.

## Request only what the table uses

Load the weights `DESIGN.md` lists and nothing else (`type.font-arrives-in-place`). A variable file covering the range is usually smaller than three static ones. Subset to the scripts you ship with `unicode-range`; the `expressive` display face needs far less than the text face.

Preload only what the first frame needs — the text face at `weight.regular` and, in `expressive`, the display weight; preloading everything competes with the page for bandwidth.

Mono for code is a system stack — `ui-monospace, "SF Mono", Menlo, Consolas, monospace` — unless code is the product.

## Swap, with a metric-matched fallback

`font-display: swap` stays: a flash of fallback text beats a flash of nothing. But swapping faces with different metrics reflows every line under the reader. The fix is a fallback scaled to the webfont's metrics, its own `@font-face` over a local system font:

```css
@font-face {
  font-family: "Brand Sans Fallback";
  src: local("Arial");
  size-adjust: <S>;
  ascent-override: <A>;
  descent-override: <D>;
  line-gap-override: <L>;
}
:root { --font-sans: "Brand Sans", "Brand Sans Fallback", system-ui, sans-serif; }
```

From the webfont's metrics (units per em `U`, ascent, descent, line gap, and average character width `w`) and the fallback's average width `wf` in its own units per em `Uf`:

```
S = (w / U) ÷ (wf / Uf)            a ratio; write it in CSS as a percentage
A = (ascent / U) ÷ S
D = (|descent| / U) ÷ S
L = (lineGap / U) ÷ S
```

`next/font` generates this (`adjustFontFallback`, on by default); `fontaine` and Capsize's `createFontStack` do it for any stack. Use them rather than tuning by eye, and match vertical metrics as well as width: width alone still changes the line box.

## Tune for the frame that shows it

Preload, subset and match for the frame where one string carries the screen (`type.font-arrives-in-place`), not the average page. For a display face (`domains/type/display-tier.md`, Loading a display face): preload the file for the hero's weight, metric-match its fallback on `size-adjust` **and** the vertical overrides, and subset it to Latin at most.

## Smoothing

`-webkit-font-smoothing: antialiased` thins text on macOS, most visibly light on dark. Set it on `body` once or not at all; per component, one weight looks different in two places.
