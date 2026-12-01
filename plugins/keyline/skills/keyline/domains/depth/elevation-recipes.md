# Elevation recipes

Starting values for each level's bundle and shadow; the depth guide's dials set their strength, `DESIGN.md` the project's choice. The same recipes as CSS and tokens: `reference/web/depth/elevation.md`.

## The bundle, part by part

| Part | Comes from | Job | Fails as |
|---|---|---|---|
| Surface | `surface.page`, `surface.raised`, `surface.inverse` (the colour guide) | Which object this is | Indistinguishable from the level below, especially in dark themes |
| Edge | `border.default` or `border.layered`, at `hairline.object` (the layout guide) | Exactly where it ends | Mushy outline; vanishes in forced colours if it was only a shadow |
| Shadow | This guide | That it is above, and how far | Fog, halo, or a shape read as a second object |
| Layer | `z.*` (the layout guide) | Makes paint order agree with the shadow | A shadow cast over something painted on top of it |

Check the four together (`depth.level-follows-behaviour`).

## The four levels

| Level | Behaviour | Surface | Edge | Shadow | Layer | Scrim |
|---|---|---|---|---|---|---|
| `elevation.flat` | Scrolls with the page | `surface.page` or `surface.subtle` | `border.default`, or none with a surface step | None | Page flow | No |
| `elevation.raised` | Picked up, dragged, or sticky over passing content | `surface.raised` | `border.default` | Contact + 1 ambient | `z.raised`, sticky chrome at `z.nav` | No |
| `elevation.floating` | Summoned, dismissed on its own; inset from the window | `surface.raised` (dark: one step lighter) | `border.default` / `border.layered` | Contact + 1–2 ambient, optional highlight | `z.popover` | No — a transparent catcher at `z.dismiss` |
| `elevation.overlay` | Blocks until answered | `surface.raised` (dark: two steps lighter) | `border.default` | Contact + 2 ambient, longest | `z.overlay` | Yes |

Sticky chrome is raised in behaviour but high on the layer ladder, because content passes under it — the one place level and layer differ, and why the layer is part of the bundle.

A tooltip is floating and transient: no contact layer and a short ambient; on `surface.inverse`, one shadow for both themes (`depth.shadow-is-one-light`).

## Building a shadow

Derive every layer from `Y`, the level's near-ambient offset; fixed proportions read as one light at different heights.

| Layer | Offset down | Blur | Tuck (drawn smaller by) | Opacity |
|---|---|---|---|---|
| Contact | 1 | 1 | 0 | α × 0.35 |
| Near ambient | `Y` | `2Y` | `Y/2` | α × 0.7 |
| Far ambient (floating and overlay only) | `3Y` | `4Y` | `Y` | α |
| Top highlight (optional, per preset) | a line along the top edge, inside | — | — | white at `h` |

`α` is the level's peak opacity, from the dials. Typical `Y`: raised 2, floating 8, overlay 16, in the platform's own unit.

**Why each proportion.** Blur at twice the offset keeps the penumbra soft without detaching; tucking the shadow by half the offset keeps it under the footprint, displaced downward — tucked, not haloed. Opacity rises with distance, as ambient occlusion: the larger far layer is fainter per pixel, so needs slightly more alpha. A platform whose shadows can't be drawn smaller than their element takes the tuck by insetting the shadow's path.

**The contact layer is for resting things**, chrome and cards; tooltips and drag previews in flight hover, and skip it. **The top highlight** is the specular catch on the top edge; where the shadow layers dial leaves it out, as in product, it is because a bright line on every menu in a dense screen is noise.

## Per preset

Each preset's layers and peak opacity are the depth dials, built by the proportions above.

Product leans on `border.default` with short shadows, so dense screens don't fill with grey. Expressive's decorative level (the levels dial) — a branded pocket, a hero card — is named, with its own bundle.

## Dark theme: a different recipe

Three things change; none is "the same shadow, darker":

1. **The surface lifts** by the dark surface lift dial; at a +0.04 step, page 0.18 → raised 0.22 → floating 0.26 → overlay 0.30. It carries most of the separation (`depth.tone-follows-level`).
2. **Drop layers rise to the dials' dark peak** (the floating shadow dial). A 4% black shadow on a near-black page is invisible.
3. **The highlight drops to a sixth.** 0.5 white along a dark top edge reads as a lit wire; 0.08 defines the edge without lighting it.

A pure black page leaves drop layers no room, so only the surface step separates and the top level must climb further. Then run the law's shadows-off test.

## Shadows on tinted grounds

Take the shadow from the ground's hue (`depth.shadow-is-one-light`): the ground's hue at low lightness, with slightly more chroma than the ground. Derive it from the ground where the platform can, or pick it by hand, and record it under its surface role, so re-tinting the ground moves the shadow.

## Edges that survive

What happens to the edge under more contrast and forced colours is `depth.edge-says-where-it-ends`, worked as paths in `domains/depth/fallbacks-and-performance.md`. Two builds are this file's:

- **The ring edge** (the edge dial): the edge drawn as the first layer of the level's one shadow definition, so edge and shadow change together and every card, menu and dialog gets the same line.
- **A card that moves by transform**, as in a reordering stack, can't change its edge without shifting layout; it takes an edge drawn outside the layout instead.

On the web: `reference/web/depth/elevation.md`, Edges that survive.

## Moving between levels

- **Hover on a raised card**, only where motion's card hover dial lifts (`depth.level-follows-behaviour`): a lift that overlaps a neighbour also takes `z.raised`, or the next sibling paints over it.
- **Drag** moves it to floating, whole — shadow, layer, dark surface — and drop moves it back.
- **A popover promoted to a dialog** changes to overlay and gains a scrim at the same moment.

## Closing an overlay

Focus return, from a menu item and when the opener is gone, is `depth.scrim-means-modal`; the code: `reference/web/depth/elevation.md`, Closing an overlay.

## The art panel

An art panel beside a form is a pattern of the sign-in screen now: `domains/patterns/forms-and-onboarding.md`. Under product it is art, so the translucency dial keeps it opaque.

## One definition per level

`depth.shadow-is-one-light`'s one definition is one named value per level per theme, which every use points at. On the web, the hazard utility classes add: `reference/web/depth/elevation.md`.

## A worked example

**Tally**, a fictional invoicing app on `product` with `app/(marketing)/**` on `expressive`, whose tokens call surfaces `canvas` and `panel` and the edge `line`: four levels in the app; menus and popovers at the defensive tier, since they carry secondary text and animate open; the top bar at the chrome tier once content scrolls under it (the translucency dial); and one chrome tier on the marketing header. Product shadows run 4–16% in light; dark lifts each level by +0.04 from a canvas at 0.21 and rebuilds the shadows at 40–55%; the scrim is 40% light, 60% dark. The tokens: `reference/web/depth/elevation.md`, A worked example.

## Recording it

```markdown
## Surfaces

| Level | Surface | Edge | Shadow | Layer |
|---|---|---|---|---|
| `elevation.flat` | `bg-canvas` | `border-line` | — | — |
| `elevation.raised` | `bg-panel` | `border-line` | `shadow-raised` | `z-raised` |
| `elevation.floating` | `bg-panel` · dark `bg-panel-float` (proposed) | `border-line` | `shadow-floating` | `z-popover` |
| `elevation.overlay` | `bg-panel` · dark `bg-panel-overlay` (proposed) | `border-line` | `shadow-overlay` | `z-overlay` |

**Scrim** — `bg-scrim`: 40% light, 60% dark.

| Tier | Blur | Saturate | Tint | Fallback | Used on |
|---|---|---|---|---|---|
| `material-chrome` | 20px | 1.7 | 76% | `bg-panel` | The app's top bar, once content scrolls under it; the marketing header |
| `material-defensive` | 24px | 1.7 | 95% | `bg-panel` | Menus and popovers |

Everything else is opaque.
```
