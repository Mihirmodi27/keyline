# Auditing colour on the web

The searches behind the colour guide's *Auditing existing code*. What each finding means is in the guide, law by law; this file is how to find it in a web codebase. The greps assume CSS, Tailwind or CSS-in-JS; adapt them.

| Look for | Grep for | Law |
|---|---|---|
| Colour literals outside token files and artwork | `#[0-9a-fA-F]{3,8}\b`, `rgba?\(`, `hsla?\(`, `oklch\(` | `color.tokens-name-jobs` |
| The same job at several values | every value used for borders; for captions and meta | `color.tokens-name-jobs` |
| Mid-ramp steps used as text | `text-(gray\|neutral\|slate\|zinc)-(300\|400\|500)`, or the project's equivalent | `color.text-tiers-are-text-tokens` |
| Icons on a text-primary tier by default | icons with the top text colour at rest | `color.text-tiers-are-text-tokens` |
| Solid borders on translucent surfaces | `backdrop-filter` elements, then their border values | `color.translucent-over-the-unknown` |
| Lost focus | `outline:\s*(none\|0)`, `:focus\b` without `-visible`, `ring-0` | `color.focus-is-findable` |
| Colour-only status | error or success styling with no icon or message; nav active by colour alone; `opacity` or a grey on titles of read or done rows | `color.state-not-colour-alone` |
| Colour with no key | chart and calendar components with category colours and no legend; badges with `title` only, or no definition at all | `color.encoding-has-a-key` |
| Uncounted colour | each hue outside accent, focus and status, and its job; third-party marks and `role="img"` illustration aside; `gradient` on surfaces, headers and chips | `color.every-hue-has-a-job` |
| Greyed brand (when comparing to the original) | a brand colour or gradient the original spent on selection, a data series, a meter, a mark or avatars, now grey or muted with no law cited | `color.keep-the-brand` |
| A second action hue | two hues on buttons, links or "needs you" markers; nav links in the accent | `color.one-hue-acts` |
| Current item | `aria-current` missing; the active class changing only `color`; the active style on `:hover` | `color.one-current-item` |
| A hue doing two jobs | a type or area hue on state or text; danger red on a live or recording state; status colour on a plain count or a zero; `.field-error` in ink | `color.status-hues-mean-status` |
| The disabled look on content | `disabled` or `opacity-50` on elements showing an empty value | `color.disabled-means-unavailable` |
| Reused accents and half-moved gradients | some gradient stops re-declared per theme, not all; single-value accents | `color.themes-are-re-picked` |
| Faint marks | type, area and person hues shared across themes; each measured at `--min 3` on panel, frame and hover | `color.contrast-holds-on-the-worst-ground` |
| Pure black | `#000\b`, `#000000`, `black` on surfaces | `color.themes-are-re-picked` |
| Two theme mechanisms | `prefers-color-scheme` in CSS alongside a toggle; missing `color-scheme` | `color.theme-is-one-switch` |
| Flash of wrong theme | theme set in a component effect, not an inline head script | `color.theme-is-one-switch` |
| Compiled context values | build-time tints or gradients a preference query must replace | `color.theme-is-one-switch` |

Then measure as the guide's audit says, with `<keyline>/scripts/contrast.mjs`; a translucent surface is composited over its backdrop with `--over`:

```sh
node <keyline>/scripts/contrast.mjs --over "#0b1220" --ladder "rgba(250,250,250,0.82)" "#16161a" "#4b4b52"
```
