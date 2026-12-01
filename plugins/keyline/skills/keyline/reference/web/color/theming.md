# Theming on the web

The code behind `color.theme-is-one-switch`: the switch, the head script, persistence, three states, `color-scheme` and preference overrides. The law is in `domains/color/guide.md`; the platform-neutral method in `domains/color/theming-mechanics.md`.

## The switch: an attribute, a class, or the media query

Which mechanism each project takes is `domains/color/theming-mechanics.md`'s table. On the web: one theme declares `color-scheme` and stops; two following the device re-declare the tokens under `@media (prefers-color-scheme: dark)`; a toggle sets an attribute (`data-theme="dark"`) or a class (`.dark`) on `<html>` by script, the media query only seeding the first visit.

An attribute suits more than two values. Every theme block keys off it:

```css
:root                    { color-scheme: light; --surface-page: …; --text-primary: …; }
:root[data-theme="dark"] { color-scheme: dark;  --surface-page: …; --text-primary: …; }
```

Utility frameworks need telling. In Tailwind v4, `@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));` — the `:where()` keeps specificity at zero, so a `dark:` utility doesn't outrank an unprefixed one just for the attribute selector. Tailwind v3: `darkMode: ["selector", '[data-theme="dark"]']`. A CSS-in-JS provider reads the same attribute instead of holding its own state.

### Theme islands

A region that must stay light in a dark page can't nest `data-theme="light"` if the dark selector matches descendants: the ancestor's match applies all the way down. Re-declare the custom properties and `color-scheme` on its container instead, `--focus` included.

## No flash of wrong theme

The theme must be on `<html>` before first paint:

```html
<script>
  (function () {
    try {
      var t = localStorage.getItem("theme");
      document.documentElement.dataset.theme = t === "dark" || t === "light" ? t
        : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    } catch (e) {}
  })();
</script>
```

Inline, since an external script is a round trip the page paints during; blocking, with no `async`, `defer` or `type="module"` (which defers implicitly); before the stylesheet, so the attribute is there when the CSS applies; in `try/catch`, because storage throws in some private-browsing modes and cookie policies, and an uncaught throw stops every script after it. Skip any of the four, or set the theme in a mount effect instead, and dark-mode users get a white flash on every load. It duplicates the theme module on purpose; comment each to point at the other.

**Under SSR** a cookie is the only way, since the server can't read storage. Check that a theming library injects a blocking head script or renders server-side — some apply the theme only after hydration.

## Persistence

```ts
type Theme = "light" | "dark";

export function readTheme(): Theme {          // initial UI state — mirrors the head script
  try {
    const t = localStorage.getItem("theme");
    if (t === "dark" || t === "light") return t;
  } catch {}
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
export function applyTheme(t: Theme): void {  // the DOM write
  document.documentElement.dataset.theme = t;
}
export function chooseTheme(t: Theme): void { // the user's action
  try { localStorage.setItem("theme", t); } catch {}
  applyTheme(t);                               // plus the crossfade, below
}
```

## Two states or three

Two states are two buttons with `aria-pressed`. Three need the head script to resolve `system` with `matchMedia` inline, and a `readChoice()` returning the stored three-way choice beside `readTheme()`, which returns the resolved theme; the live `matchMedia` listener is in `reference/web/motion/presence-and-travel.md` (*Theme cross-fade*).

## The crossfade on toggle

The CSS is in `reference/web/motion/presence-and-travel.md`, the timing in `domains/motion/patterns.md` (*Theme cross-fade*) and the reduced-motion branch in `domains/motion/guards.md`. Call it around `applyTheme`.

## `color-scheme`

In every theme block, as above (`domains/color/theming-mechanics.md`, `color-scheme`).

## Preference overrides

A preference block re-declaring theme values at the same specificity goes **after** every theme block and names every theme selector:

```css
@media (prefers-reduced-transparency: reduce) {
  :root, :root[data-theme="dark"] {
    --material-nav-tint: var(--surface-raised);
  }
}
```

That swaps the tint only; dropping the blur is the other half, owned by the depth guide. `prefers-contrast: more` re-declares the lower text tiers the same way.

Forced-colours mode, which no theme block reaches: `reference/web/color/signals.md`.
