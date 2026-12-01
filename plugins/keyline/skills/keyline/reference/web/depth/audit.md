# Auditing depth on the web

The searches behind the depth guide's *Auditing existing code*. What to look for, law by law, is in `domains/depth/guide.md`; this file is how to find it in a web codebase.

## Searching the source

Start from the setup scan's `Shadows` and `Backdrop filters` tables, then grep for what it can't pair:

```sh
rg -n "box-shadow|shadow-\[|shadow-(sm|md|lg|xl|2xl)" src
rg -n "backdrop-filter|backdrop-blur|-webkit-backdrop" src
rg -n "prefers-reduced-transparency|prefers-contrast|forced-colors|@supports" src
rg -n "z-index|z-\[|\bz-[0-9]" src
rg -n "background-clip:\s*text|animation:.*infinite" src
rg -n "border rounded|rounded-\S+ border|border-\S+ rounded|<Card\b" src   # boxes: count per screen
```

## Reading what it finds

- **Each filtered element**: its `saturate()`, its tint, its ancestors' `transform`, `filter`, `perspective`, `contain` and `will-change`, what it can overlap, and every text tier against the worst backdrop.
- **Fallbacks**: present, both halves of reduced transparency, *after* the theme blocks; both properties in the compiled CSS (`reference/web/depth/fallbacks-and-performance.md`).
- **Budget**: filtered surfaces visible at once, any at `opacity: 0` rather than unmounted, any animated blur.
- **Edges**: run the page with `prefers-contrast: more` and `forced-colors: active` emulated, and check every surface above flat still shows where it ends.
