# Colour tokens on the web

How the colour roles become code on the web: custom properties per theme, which values are runtime and which build-time, the framework layer, and Harbour as CSS. The laws are in `domains/color/guide.md`; the derivation in `domains/color/deriving-a-ramp.md`.

## Runtime or build-time

*Was colour law 10.*

**A value that has to change with theme, user preference or container is a runtime custom property on the root; the fixed vocabulary may be build-time tokens. Anything that isn't a single colour — a gradient, a shadow stack — is runtime regardless.** This is how `color.theme-is-one-switch` holds on the web.

A build-time token (a Sass variable, an inlined JS constant, a static theme object) can't be re-declared by a media query, so `prefers-reduced-transparency`, `prefers-contrast: more` and the toggle can't reach it; and no token system has a slot for `linear-gradient()` or a four-layer `box-shadow`.

Which values change at run time is `domains/color/theming-mechanics.md`'s table. On the web, each is a custom property per theme, surfaced through the framework's token system; translucent tints answer `prefers-reduced-transparency`, lower text tiers `prefers-contrast: more`, and a gradient or shadow stack may be one shared constant instead.

"Build-time" is any value compiled to a literal — a Sass variable, an inlined JS constant, a token pipeline resolving to hex, Tailwind v4's `@theme inline` holding a literal — which no media query or theme attribute can re-declare. Keep literals in the theme blocks and point the build-time layer at them: in Tailwind v4, `@theme` entries, or `@theme inline { --color-surface: var(--surface-page); }` so themes can re-declare them; in a Tailwind config, `theme.extend.colors` entries set to `var(--…)`, as in `colors: { surface: "var(--surface-page)" }`; in a JS theme object, keys holding the same `var()` references.

A value that needs a per-theme *structure* (`domains/color/theming-mechanics.md`) is one shared constant holding both forms, exported once and referenced everywhere.

## Writing the roles

Name custom properties for roles (`--text-tertiary`, `--border-layered`), never for steps (`color.tokens-name-jobs`; an existing numbered ramp: `domains/color/deriving-a-ramp.md`). Values in `oklch()`, as that file's *Work in OKLCH* says.

Harbour's core blocks, from `domains/color/deriving-a-ramp.md`:

```css
:root {
  color-scheme: light;
  --surface-page: oklch(1 0 0);
  --surface-hover: oklch(0.955 0.008 195);
  --border-default: oklch(0.9 0.008 195);
  --text-primary: oklch(0.22 0.008 195);
  --text-secondary: oklch(0.41 0.008 195);
  --text-tertiary: oklch(0.52 0.008 195);
  --accent: oklch(0.5 0.08 195); /* white text 5.77:1 */
}
:root[data-theme="dark"] {
  color-scheme: dark;
  --surface-page: oklch(0.17 0.008 195);
  --surface-hover: oklch(0.24 0.008 195);
  --border-default: oklch(0.3 0.008 195);
  --text-primary: oklch(0.92 0.008 195);
  --text-secondary: oklch(0.73 0.008 195);
  --text-tertiary: oklch(0.64 0.008 195);
  --accent: oklch(0.75 0.1 195); /* re-picked; dark page text on it 8.94:1 */
}
```

The translucent set as values, from the colour guide's dial:

```css
:root                    { --wash-layered: oklch(0 0 0 / 0.04); --border-layered: oklch(0 0 0 / 0.08); --border-layered-hover: oklch(0 0 0 / 0.14); }
:root[data-theme="dark"] { --wash-layered: oklch(1 0 0 / 0.05); --border-layered: oklch(1 0 0 / 0.1);  --border-layered-hover: oklch(1 0 0 / 0.16); }
```

## Gradients

Every stop is a custom property re-declared per theme (`color.themes-are-re-picked`), and the gradient itself is one runtime value or shared constant, never a literal in a component.
