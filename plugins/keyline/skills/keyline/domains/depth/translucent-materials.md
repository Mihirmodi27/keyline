# Translucent materials

Only for presets that allow translucency, and surfaces that passed the decision flow in `domains/depth/guide.md` (*Building it for a project*). The same materials as CSS: `reference/web/depth/materials.md`.

## What convinces

Material, not effect, takes all five; drop one and it stops convincing.

| | Part | Job | Without it |
|---|---|---|---|
| 1 | Blur | Suppress the backdrop so the surface's own content reads | Text over text |
| 2 | Saturation correction | Undo the greying that blur causes | Cloudy, dirty wash |
| 3 | Tint | Carry legibility, identity and the theme | Illegible whenever the blur fails |
| 4 | Edge (`border.layered`) | Say where the surface ends | Mush at the boundary |
| 5 | Shadow (the level's) | Say it is above | A flat patch, not a floating object |

Parts 4 and 5 are the level's, not the material's (`depth.material-follows-the-backdrop`).

## Choosing the tier

The tiers are `depth.material-follows-the-backdrop`'s, their values the tiers dial, and how many a project needs the tiers note. A third comes only when something decorative wants its backdrop seen. Define tiers for real surfaces, never expected ones; an unused tier is dead code someone will treat as load-bearing. Name tiers by job under `material.translucent` — `chrome`, `defensive`, `soften` — in the project's naming style.

## Why saturation

Why blur greys a backdrop, and where the correction runs, is `depth.material-follows-the-backdrop`. More blur wants more saturation; softening tiers sit lower, since boosting a backdrop that is the subject makes the surface louder than its contents. Brightness and contrast adjustments are second-order; greyscale on a backdrop defeats the material.

## The tint

Its colours belong to the colour guide, as does why they are runtime values, not build-time tokens. This guide sets **opacity** by tier, plus three depth rules:

- **In light themes, not pure white.** A tint matching `surface.raised`, a step off the page, reads as an object on it; white on a white page reads as a hole.
- **In dark themes, lighter than the page**, since raised means more contrast (`depth.tone-follows-level`); a darker tint is a hole the other way.
- **On a large surface, a gradient**, brighter at the top where the light is — the top highlight at a scale where a single line would be lost. In dark themes keep the direction, change the base: a white-based gradient over a dark page reads as fog.

## Text against the worst backdrop

A translucent tint composites per channel:

```
shown = α × tint + (1 − α) × backdrop
```

Blur doesn't rescue the worst case; a large dark patch stays dark after averaging. Composite over the lightest and darkest possible backdrop — white and black if arbitrary — and check every tier against both (`depth.translucency-keeps-contrast`).

A worked check: chrome tint `rgb(250 250 250 / 0.72)`, light-theme ladder `text.primary #16161a`, `text.secondary #4b4b52`, `text.tertiary #6b6b73`.

| Backdrop | Composite | `text.primary` | `text.secondary` | `text.tertiary` |
|---|---|---|---|---|
| White page | `#fbfbfb` | passes | passes | 5.1:1 |
| Black photograph | `#b4b4b4` | 8.7:1 | **4.2:1** | **2.6:1** |

At 95% the dark composite becomes `#eeeeee`: `text.secondary` 7.5:1, `text.tertiary` 4.55:1 — passing, just. Hence the defensive tier for anything below `text.primary` over arbitrary content.

```sh
# --over composites the tint over the backdrop, then checks the ladder on the result (#b4b4b4)
node <keyline>/scripts/contrast.mjs --over "#000" --ladder "rgba(250,250,250,0.72)" "#16161a" "#4b4b52" "#6b6b73"
```

Record the ratio against the worst composite in `DESIGN.md`, naming the backdrop.

## Over still art

Not in `product` (the translucency dial). Where `expressive` names one as brand material, a soften-tier surface over still art — a folder's front panel showing the sheets behind it — keeps saturation low, since the backdrop is the subject, and needs no text measured, since it carries none. Its opaque path: `domains/depth/fallbacks-and-performance.md`. Over art that animates, skip the material and draw the frost into the art. On the web: `reference/web/depth/materials.md`, Over still art.

## Glass over glass

`depth.one-blur-per-stack`: the upper surface goes defensive or opaque, and its blur is then decoration.

## The wrapper and the surface

On some platforms, a surface that moves, or an ancestor that moves it, changes what the material samples, for every frame of the movement; the two remedies are `depth.translucency-keeps-contrast`'s. On the web, which properties do it and what else they trap: `reference/web/depth/materials.md`, The wrapper and the surface.

## Gradient strokes

*Was depth law 13.*

**A gradient on an element that changes size is anchored in fixed lengths, so it holds still while the element grows.** Stops placed as fractions rescale with the box: a panel opening from a slim bar runs its whole sweep inside the closed bar — louder closed than open — and shimmers as it grows. Anchored at fixed distances from the top, the top holds still and the colour grows downward. Fractional stops suit only a box that never changes size. A gradient stroke is the fill and the stroke as two layers of one box, each sized to the whole box, or every side shows the wrong end of the ramp — which looks almost right.

The stroke colours are a chromatic spend — in most presets the colour system's one exception — and the colour guide's to name (the gradient strokes and glows dial). On the web, the two layers with no wrapper or mask: `reference/web/depth/materials.md`, Gradient strokes.

## Glows and sheens

*Was depth law 14, in part.*

Light is emitted from the sides and passes once.

- **A coloured glow is weighted to the sides**, two horizontal casts and one below, each tucked well under the element, so it reads as emission. One centred coloured shadow is a drop shadow that happens to be blue.
- **A glow reporting a state holds as long as the state** — hovered *and* open — so the light agrees with the chevron. Timing is the motion guide's; under reduced motion the change is instant, not removed.
- **A sheen crosses once and stops.** A looping sheen claims the thing is still working; whether a live loop runs at all is the motion guide's (`motion.paused-means-still`). Under reduced motion there is no sweep, only the plain colour. Text a sheen paints by clipping a gradient is restored to painted text when the sweep ends, or selection and forced colours break.
- **The inner glow** is the agent material's, described in `depth.agent-has-one-material`.

On the web: `reference/web/depth/materials.md`, Glows and Sheens.
