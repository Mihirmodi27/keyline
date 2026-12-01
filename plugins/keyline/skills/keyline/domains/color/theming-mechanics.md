# Theming mechanics

The method behind `color.theme-is-one-switch`, on any platform. The code for the web — the head script, persistence, framework variants, `color-scheme`, preference overrides — is in `reference/web/color/theming.md` and `reference/web/color/tokens.md`.

## The switch: one source of truth

| The project has… | Mechanism |
|---|---|
| One theme | None. Tell the platform's own controls which scheme they sit in, and stop |
| Two themes, no control, following the device | The device's setting re-declares the tokens. One source of truth, so it is fine |
| A theme control | The reader's choice, stored and applied at the root, which every theme block keys off. The device's setting only *seeds* the first visit |

A stored value with room for more than two names suits a third theme later. Whatever the platform, every theme is one block re-declaring the same role names, and components reference the roles, so no component branches on the theme.

### Theme islands

A region that must stay light in a dark page — an embedded document preview, a print-styled code sample — re-declares the role values, and the platform controls' scheme, on its own container; since components reference roles, everything inside re-themes. A dark band on a light-only page — a testimonial strip, a closing call to action — is the same island, and `focus` is among what it re-declares, measured at 3:1 against the band (`color.focus-is-findable`). On the web, nesting a theme attribute doesn't do this on its own: `reference/web/color/theming.md`.

## No frame in the wrong theme

The choice is read and applied before anything draws. On the web that is a blocking script in the document head, before the stylesheet; a server-rendered page renders the choice from a cookie, since the server can't read the reader's storage; a native app applies it before its first window appears. Applying it after the first frame — once the interface has mounted — flashes every dark-mode reader white on every load. Check that a theming library applies the theme before first paint; some apply it only after the page becomes interactive.

## Persistence

Keep three things apart, since they have different callers: **reading** the stored choice (which seeds the interface's own state and mirrors the before-first-frame step), **applying** a theme (the one write to the root), and **choosing** one (the reader's action: store, then apply). Keeping apply apart from choose lets the toggle animate and the first frame not.

**Compare, don't parse:** match the stored value exactly against the known names, so a stale, corrupted or older-version value falls through to the default. **Guard every storage access:** storage can be refused in private modes and by cookie policies, and a lost preference is an annoyance where a thrown error is a broken page.

## Two states or three

**Two (light, dark):** two buttons each reporting whether it is pressed are simpler to build and explain than a tri-state.

**Three (light, dark, system)** costs two things; skipping either is the common bug:

1. The before-first-frame step resolves "system" too, and the interface can read both the stored three-way choice and the resolved theme.
2. A live listener, so the page follows the device *while it's open*. The listener, and the transition hold it needs so a device switch doesn't cross-fade, are in `domains/motion/patterns.md` (*Theme cross-fade*).

Following the device on load and then silently stopping is worse than not offering the option. Which to ship is the theme control dial.

## The crossfade on toggle

A reader's toggle cross-fades and a device switch doesn't; the timing is motion's (`domains/motion/patterns.md`, *Theme cross-fade*) and its reduced-motion branch is in `domains/motion/guards.md`, since `duration.theme` and `ease.colour` are its tokens. Call it around the apply step.

## `color-scheme`

The platform's own controls follow the theme, in every theme block: scrollbar tracks and thumbs, checkboxes, radios and selects, date pickers, autofill, and the default canvas before your background paints. A white scrollbar track reads as broken dark mode like little else. On the web the declaration is `color-scheme` (`reference/web/color/theming.md`); a native toolkit's appearance setting does the same job.

## What changes at run time

| Value | Where it lives | Why |
|---|---|---|
| The role vocabulary — surfaces, text tiers, borders, accent | One value per theme, behind the role's name | Themes re-declare them |
| Translucent material tints | A value a preference can replace | Reduced transparency swaps them for solids |
| Lower text tiers, if the project supports it | A value a preference can replace | A request for more contrast may raise them |
| Gradients, shadow stacks, filter chains | One shared constant, holding each theme's form | No colour-token slot holds them |

A value compiled to a literal can't be re-declared by a theme or a preference. How that splits between run-time and build-time tokens on the web: `reference/web/color/tokens.md`.

In the platform's high-contrast mode system colours replace the palette: backgrounds and shadows go, outlines and borders survive — and with them goes a shadow-drawn focus ring and any state carried only by a background tint (`color.state-not-colour-alone`).

## Where per-theme variants are still needed

Tokens re-tint, so most components need no theme branching. The exceptions change *structure*: a shadow whose inset highlight weakens while its ambient layers strengthen several-fold; a two-toned edge that must nearly vanish in dark, where it reads as a glowing line. The test: **can this be one token whose value changes?** If not, it needs a variant — once, as one shared constant holding both theme forms.
