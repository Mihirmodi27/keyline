# Surfaces and Depth

Every surface claims a place: a table row, that it is part of the page; a sticky header, that content passes under it; a menu, that it arrived over the page and will leave; a dialog, that nothing else can be touched until it is answered. A surface whose depth contradicts its behaviour is lying — a dialog that looks like a menu, a card that seems to float but scrolls with the page.

The organising idea is **depth reports behaviour**: a surface rises because of what it does, never because of how important it feels. The laws hold under every preset; the dials move between them.

## Before you start

Reads `DESIGN.md` `## Surfaces`.

Boundaries: which regions get a surface at all, and what divides sections, are the divider table (`layout.sections-show-their-boundaries`); the radius ladder and nesting, line weights and the layer ladder are the layout guide's; surface, edge and tint colours, and why translucent tints are runtime values, the colour guide's; the timing of anything that lifts, glows or opens, and everything about hover, the motion guide's; a confirmation's flow and a sign-in page's layout, the patterns guide's. This guide picks which a surface takes and checks they agree.

## Laws

### `depth.level-follows-behaviour` A surface's level follows what it does, and comes whole

*Was depth law 1.*

**Every surface sits on exactly one level of a named ladder — flat, raised, floating or overlay — chosen by what the thing does rather than how important it feels, and takes that level's surface, edge, shadow and layer together; a change of state moves all four at once.**

The level follows behaviour: it sits in the flow, is lifted or stuck while content passes under it, is summoned and dismissed on its own, or blocks until answered. The four parts are four spellings of one fact, and mixing them is the bug the ladder prevents: a card given the menu's shadow on hover but not its layer is painted over by the next sibling, clipping the lift. Three right and one borrowed is the commonest depth bug, and no single-property check catches it. A drag, a drop and a popover promoted to a dialog, worked through: `domains/depth/elevation-recipes.md`, Moving between levels. Whether a card's shadow changes under the pointer at all is motion's card hover dial (`motion.hover-keeps-layout`); only where it is set to lift is the deeper shadow raised's own hover state.

The ladder has only the rungs this project uses; the levels dial lists the most a preset may have. A dead rung is worse than an absent one: the next person assumes it is load-bearing. A further level usually means two differ too little to tell apart.

A level is also one component per role: every menu, select and popover is the system's one floating panel, and the primary button is one component everywhere (`patterns.one-role-one-style`). A destructive confirmation is the system's dialog with different contents: `domains/patterns/dialogs-and-destructive.md`.

→ The four levels as bundles: `domains/depth/elevation-recipes.md`. On the web: `reference/web/depth/elevation.md`.

### `depth.floating-layers-stand-apart` A floating layer reads as floating

*Was depth law 1, in part; new.*

**A layer that floats stands clear of the window as well as the page, inset from every window edge with no side flush against it, and stays a layer over everything beneath it whatever shape the page takes; a panel docked to an edge is chrome, not a floating layer.**

The page showing on every side of a panel is what says it arrived and will leave. Dock it to the window's edge and it reads as a sidebar the layout made room for, and the reader looks for its place in the page rather than for the way out. A floating panel sits in from the window by the gutter, its corners following the screen's one corner character (`layout.one-corner-character`).

A sheet keeps its own level, surface, edge and shadow over the whole interface even where the page beneath it goes square at its corners or runs full-bleed: the page changing shape never folds the sheet into it. A sheet that merges with the page is read as a new page, and the reader loses the sense that closing it returns them where they were.

### `depth.card-is-one-object` A card is one object, and nothing inside it is boxed again

*Was depth law 2.*

**A card — a surface with its own edge — is reserved for one object the reader acts on or takes in whole, and nothing inside a card or a section panel is boxed again.**

A box says "this is a thing". Put one round every section, stat and list and every region claims to be a thing, so none is; each nesting adds an edge, a padding and a radius, and a screen built of boxes in boxes reads as a template however good its type. Which regions get a surface at all is decided once, in the divider table (`layout.sections-show-their-boundaries`); this law builds what that table gives a surface, and keeps everything else off one.

- **One object** — a decision awaiting approval, a document, a side rail — is a card. A rail with two topics is one card in two parts, parted by a divider; several items of one kind (three pending approvals) share one card the same way, not a card each.
- **A section panel** — the divider table's row for groups that save together — is `elevation.flat`, because it doesn't float; its shadow is the section panel framing dial.
- **A note**, an aside or a caveat, and **an icon** beside its label take no box of their own: the note and icon tile dials.

The quiet devices that replace a box are `layout.sections-show-their-boundaries`'s. The test: take the edge away. If the object still reads as one thing from space and its heading, the edge is decoration.

Then check the measure: columns of text squeezed under the reading measure's floor by a box's padding want fewer columns (`layout.one-reading-measure`).

### `depth.edge-says-where-it-ends` Depth needs an edge as well as a shadow

*Was depth law 3.*

**Any surface above flat has an edge that says where it ends, not only a shadow that says it is above; on a backdrop that is translucent or not its own the edge is translucent too, and the edge is what remains when the reader's settings take shadows away.**

A shadow is a soft gradient and cannot draw a boundary; without an edge the outline is mush, worst in dark themes, where shadows have almost no headroom. The edge is `border.default` on an opaque surface; on a translucent one, or any backdrop it doesn't control, the translucent `border.layered` (`color.translucent-over-the-unknown`). Its weight is layout's object-edge line weight, `hairline.object` (`layout.lines-weigh-by-job`).

Where the preset draws the edge as a ring at the head of the shadow (the edge dial), it is still the edge. When the reader asks for more contrast it becomes a full line, whose whole job there is a boundary you can find. Where the system forces its own colours, every shadow goes and only edges are painted, so a surface designed with no visible edge still carries an invisible one for the system to draw. `elevation.flat` has no shadow: an edge or a surface step, never a faint shadow posing as a border.

→ On the web, the ring, the contrast swap and the forced-colours edge: `reference/web/depth/elevation.md`.

### `depth.shadow-is-one-light` A shadow models one light, in layers, and lives in one definition

*Was depth law 4.*

**A shadow is a contact layer plus one or two ambient layers cast by a single light above, tucked under the surface and felt rather than seen; its strength follows what sits immediately behind the surface, and each level's shadow has one definition that every use points at.**

The faint contact layer makes a surface look *resting on* something; two ambient layers fall off like a penumbra where one large blur reads as fog; each layer is tucked under the element, since a shadow that spreads past its footprint reads as a glow. An optional top highlight does more for floating than any drop layer. Higher levels get more and longer layers; a transient tooltip drops the contact layer, since it hovers.

Strength follows **what is immediately behind the surface**, not the theme: a tooltip on `surface.inverse` needs the same strong shadow in both themes, since its own surface is what the shadow separates. On a tinted ground the shadow takes the ground's hue, darkened; neutral black on a warm cream page reads as dirt.

Nobody spots a value that drifted in one of five copies, so **a layered shadow has one definition per level, extracted the moment it appears twice**.

→ Deriving the layers from one offset: `domains/depth/elevation-recipes.md`. On the web: `reference/web/depth/elevation.md`.

### `depth.tone-follows-level` Tone follows level

*Was depth law 5; new.*

**Surfaces on one level compute to one tone, and each level steps the same way from the one beneath it — in a dark theme, always lighter — so no surface reads darker than its neighbours for being stacked, and the shadow is only a secondary cue.**

Raised means more contrast against the page. In a light theme raised surfaces may sit a step either side of it — white cards on a grey page, grey panels on a white one (the light-theme raised surface choice) — so long as every level steps the same way. In a dark theme they are always lighter, because a black shadow on a near-black page has nowhere to go, and strengthening shadows alone leaves every level looking like the page. The dark shadow is its own recipe (`domains/depth/elevation-recipes.md`), and the dark page is a re-pick, never pure black (`color.themes-are-re-picked`).

One level, one tone, wherever it sits. A part-transparent fill or a tint laid over a surface of its own tier composites to a different tone from its siblings, so a card inside a panel turns darker than the same card on the page and reads as another level, or as disabled. Tones are computed per level, as opaque values, so neighbours at one level match whatever they are stacked on.

The test: switch shadows off. If surface and edge can't tell floating from raised, the step between levels is too small. Glass's own values: `glass/depth/depth-cues.md`.

### `depth.translucency-is-earned` Translucency is earned by what passes under it

*Was depth law 6.*

**A surface is translucent only where content continues underneath it and seeing that content helps the reader; where either half is false, the surface is opaque.**

It holds for chrome that content scrolls under, and for a floating layer whose context helps the reader: a drawer, menu or popover summoned over the page keeps the reader's place by showing it. Which of those a preset allows is the translucency dial. It fails for:

- **A section, panel or sidebar in the flow** — it's the page, not floating.
- **A card in a grid or a row in a list** — nothing meaningful is behind it, and a material per row is the worst cost there is.
- **Anything holding reading copy** (`depth.translucency-keeps-contrast`).
- **A flat, single-colour backdrop** — nothing to reveal; use the tint.
- **Content behind that must stay readable** — that wants an opaque, shadowed surface beside it, not a blur over it.
- **Video, moving art or anything animating** — the material re-renders on every frame the backdrop moves, and frost over motion reads as a smear.
- **A preset that disallows it** (the translucency dial).

→ On the web, what each case costs: `reference/web/depth/fallbacks-and-performance.md`.

### `depth.material-follows-the-backdrop` The material follows the backdrop

*Was depth laws 7 and 8.*

**A translucent material is set by how little is known about what passes behind it, never by the surface's size or importance: blur and tint strengthen as that knowledge falls, and every blur restores the colour it averages away.**

Three tiers name the knowledge: soften, for a backdrop meant to stay recognisable; chrome, for arbitrary content passing under; defensive, for anything, other translucent surfaces included. The preset picks which tiers exist and the tiers dial gives their values.

Blur averages each point with its neighbours, pulling colours toward grey, more so the wider it runs; blur plus a pale tint alone is the cloudy, dirty wash "glassmorphism" describes. A saturation correction, applied after the blur in the same pass, undoes it for free. Go lower where the backdrop is itself the subject; past about double, colours turn radioactive.

The material only swaps the surface: edge, shadow and layer stay the level's (`depth.level-follows-behaviour`), so a translucent menu takes an opaque menu's edge weight, shadow and layer.

→ Tiers, saturation and the tint: `domains/depth/translucent-materials.md`. On the web: `reference/web/depth/materials.md`.

### `depth.translucency-keeps-contrast` Translucency keeps its contrast

*Was depth laws 9 and 10.*

**Text on a translucent surface keeps its contrast against the worst backdrop that can pass under it, judged from the tint alone, as though the blur were gone.**

Measure the tint composited over the lightest *and* the darkest backdrop it can land on, never the tint as if it were opaque. A chrome-tier near-white tint is near-white over a white page and mid-grey over a dark photograph, so a text tier that passes on one fails on the other as scrolling carries it between them. The opaque-tint number is a fiction.

The blur is a bonus. Anything that weakens it — a moving ancestor, such as a menu's scaling wrapper for the whole of its animation; a platform that can't draw it; a reader who turned transparency down — leaves the tint alone over a busy page, so the tint has to carry legibility by itself.

Make it true, in order: raise the tint until it is effectively opaque behind text; over arbitrary content at the chrome tier carry only `text.primary`, and icons at their label's tier, since even `text.secondary` falls short over a dark image; keep reading copy off translucent surfaces; and where the surface moves, move one element and draw the material on another, or thicken the tint to the defensive tier. Colour measures the ladder where it is worst (`color.contrast-holds-on-the-worst-ground`); this law says where that is on a translucent surface.

→ The compositing arithmetic and a worked check, with the numbers: `domains/depth/translucent-materials.md`. On the web, the moving wrapper and the translucent surface: `reference/web/depth/materials.md`.

### `depth.one-blur-per-stack` Translucency over translucency needs a tier gap

*Was depth law 11.*

**Where one translucent surface overlaps another, the upper is a visibly different tier — a much heavier tint, or opaque — and any vertical stack holds at most one meaningful blur.**

Stacked blurs don't compose: the upper samples the lower's already-blurred result, which varies with paint order and platform rather than doubling the frost. And two surfaces at one tint read as one object: a panel over a dock at the dock's tint looks like the dock grew.

### `depth.scrim-means-modal` A scrim says "modal", and only modal

*Was depth law 12.*

**Only the overlay level brings a scrim, and a modal layer, when it closes, hands focus back to whatever opened it.**

A scrim says the rest of the interface is paused: a menu with one falsely claims to be modal; a dialog without one looks like a menu that won't close. A floating layer's outside-click catcher is transparent. The scrim darkens toward the ground's hue, stronger in dark themes, where dimming near-black barely registers and the overlay's surface step (`depth.tone-follows-level`) does most of the separating. A blurred scrim, a material over the whole window and the costliest surface there is, appears only where the preset allows it, and its radius never animates (the scrim dials).

Modal also hands back what it took. Toolkits do this for a trigger they rendered, but a dialog opened from state — a row's menu item, a shortcut, a selection — has no trigger for the toolkit to fall back to, so store the opener as it opens and restore it on close, or the next Tab starts from the top of the page. Opened from a menu item, the opener is the menu's trigger, since the item left with the menu; when the opener is gone, focus goes to its neighbour or the list's heading, never the page top.

→ On the web, the stored opener: `reference/web/depth/elevation.md`, Closing an overlay.

### `depth.material-has-an-opaque-path` Every material has an opaque path, and it is the default

*Was depth law 15.*

**Every translucent material has an opaque form that is its default path, taken whenever the material can't be drawn and whenever the reader asks for less transparency, and removing the effect removes it whole; a request for more contrast strengthens the edge and leaves the surface alone.**

Opaque first makes the path without the material the default, and so the tested one. Less transparency needs both halves, an opaque surface *and* no blur: dropping the blur only leaves a thin tint over live content, dropping the tint only still pays for the blur. More contrast promotes the edge and leaves the surface, so it composes with less transparency: an opaque surface with a strong edge. Forced colours keep only edges (`depth.edge-says-where-it-ends`). The reader's preferences are applied after every theme rule that sets the same values (`color.theme-is-one-switch`), and what ships is checked, not what was written: a build step can drop the very property one platform needs.

→ The paths, and the budget: `domains/depth/fallbacks-and-performance.md`. On the web, the fallback block in order and the prefix: `reference/web/depth/fallbacks-and-performance.md`.

### `depth.agent-has-one-material` The agent has one material

*Was depth law 14, in part; new.*

**Every surface the agent speaks or works on carries one material, the same on each, and nothing that isn't the agent's carries it.**

The material says whose work this is — the agent's card, drawer, chat or draft — so a reader learns it once and finds the agent anywhere by it. A second agent look on another screen, or the agent's material borrowed to make something else feel special, breaks the signal both ways. Which material it is is the agent material dial. What marks live work on top of it, and when that leaves, is `domains/patterns/agents-and-drafting.md`'s.

The inner glow is the one glow that sits inside a surface: even on all sides, strongest at the edge and gone before the content, so it marks the surface without tinting what the reader judges.

→ Glows and sheens: `domains/depth/translucent-materials.md`.

## Dials

| Dial | editorial | product | expressive |
|---|---|---|---|
| What gets a surface | the divider table (`layout.sections-show-their-boundaries`); a card only for one object | as editorial | the divider table (`layout.sections-show-their-boundaries`); a card for one object or a named brand object (was depth law 2) |
| Section panel framing: edge only, or edge + soft shadow | Edge only | Edge only; edge + soft shadow is an optional change on a plan | Edge only, or edge + soft shadow (was depth law 2) |
| Note or caveat | A hairline rule on its leading edge, no tinted box | as editorial | as editorial (was depth law 2) |
| Icon tile: none or tile | None: the glyph sits on the surface beside its label; an empty state's glyph is the one exception and takes its tile (`domains/patterns/states-and-notifications.md`) | None, with the same empty-state exception | as product (was depth law 2) |
| Card heading | A heading on the card's own surface | A heading row over a hairline, in the table header's treatment | as editorial |
| Translucency | Chrome only (a sticky header, a dock), or none | Floating layers take it: drawers, menus and popovers (a toolbar's menu included) and overlays; the top bar only once content scrolls under it; never chrome at rest, content or art | Brand material, each use named (was depth law 6) |
| Translucent tiers | ≤ 2: chrome, defensive | Chrome or defensive | ≤ 3 (was depth law 7) |
| Translucent surfaces on screen at once | ≤ 3, none wider than the reading measure except fixed chrome | The open floating layers and the scrolled top bar | ≤ 4; one over the whole window only as a static overlay scrim (was depth law 16) |
| Elevation levels, at most | 3: flat, floating, overlay (raised only for sticky chrome) | 4: flat, raised, floating, overlay | 4, plus at most one named decorative level (was depth law 1) |
| Edge above flat | A border at `hairline.object` | A ring at `hairline.object`, at the head of the shadow stack; a full line where the reader asks for more contrast | A border, or a named gradient stroke (was depth law 3) |
| Floating shadow, peak layer opacity (light / dark) | 6% / 50% | 10% / 55% | 16% / 60% (was depth law 4) |
| Shadow layers on floating | Contact + 2 ambient + top highlight | Contact + 1 ambient | Contact + 2 ambient + top highlight |
| Dark surface lift per level (OKLCH L) | +0.05 | +0.04 | +0.06 (was depth law 5) |
| Scrim opacity (light / dark) | 32% / 56% | 40% / 60% | 48% / 64%, brand-tinted allowed (was depth law 12) |
| Scrim blur | None | None | ≤ 8px, never animated |
| Primary button finish: flat, gloss or glass | Flat | Flat; glass only as a recorded exception to the translucency dial | Flat; the primary call to action may carry the page's one raised accent, a small shadow at `elevation.raised` |
| Agent material: tinted ground, accent edge or inner glow | Tinted ground | Tinted ground; inner glow only by recorded decision | Inner glow allowed (was depth law 14) |
| Gradient strokes and glows | At most one, as the colour system's exception | None beyond the button finish, the agent material and `exception.ai-live` | Allowed, each named for its job (was depth law 14) |

**Chosen once.** Good products go both ways on these, so no preset has a default: `init` asks, and `DESIGN.md` records the answer.

| Choose at init | Options | From |
|---|---|---|
| Light-theme raised surface | lighter than the page (white cards on a grey page) · darker than the page (grey panels on a white one) | (was depth law 5) |

**Translucency.** Moving up a preset trades contrast certainty, a fallback path and a filter pass per surface for atmosphere. Fluent, daily product readers gain nothing from atmosphere and lose a lot to a header dimming to mid-grey over a data table, so product's translucency goes where it keeps the reader's place: a drawer, menu, popover or overlay is summoned over the page, so showing the page through it keeps the reader oriented, and the top bar earns it only once something scrolls under it. **Under product a menu or popover takes the material, not as an option**: one opened from a toolbar is translucent like any other, and the top bar stays opaque until content passes under it. What text it may carry is `depth.translucency-keeps-contrast`'s, which usually puts a menu at the defensive tier: it carries text below `text.primary`, its wrapper animates, and it may open over the translucent bar. At rest, chrome and content stay opaque, edges and opaque surfaces doing the work, and art stays opaque too; in fluent product tools translucency there is decoration that costs contrast. Editorial allows it on chrome, because seeing the page being read scroll under keeps the reader oriented. Expressive spends it as brand material, each use named, a soften-tier surface over still art among them. Glass spends its own count: `glass/depth/guide.md`.

**Translucent tiers.** Role-tier ranges, which the preset picks from:

| Tier | Blur | Saturation | Tint opacity | Backdrop |
|---|---|---|---|---|
| Soften | 6–10px | 1.2–1.4 | 35–60% | Content you want recognised |
| Chrome | 16–24px | 1.6–1.8 | 70–80% | Arbitrary content passing under |
| Defensive | 20–28px | 1.6–1.8 | 92–97% | Anything, including other translucent surfaces |

Most projects need one tier, chrome, and a second when a floating panel opens over it. Why trimming the blur saves no frames: `domains/depth/fallbacks-and-performance.md`, The cost model.

**Section panel framing.** A section panel doesn't float, so its edge is enough, and on a working screen a shadow round every settings group fills the page with grey. Some good products do lift panels with a soft shadow beside the edge; that is a taste choice, offered on a plan as optional, never a fix. What the panel is: the divider table's row (`layout.sections-show-their-boundaries`).

**Note, icon tile and card heading.** A tinted box round a note claims it is an object; the leading rule marks an aside without one. The tile behind an icon is a box that holds nothing, and only a glyph that carries a state keeps its status colour (`color.state-not-colour-alone`). Product's card heading borrows the table header's treatment — filled where the table's header is filled — so a card and a table on one screen read as one family.

**Button finish and agent material.** Each project records its choice of both in `DESIGN.md` `## Surfaces`. Gloss is a subtle accent gradient, a rim at `hairline.object` and a small shadow; glass is a translucent fill with its edge, under `depth.translucency-keeps-contrast` and with its opaque path. A finish is on the one primary button, never a second button style. An accent edge is at `hairline.object`, the object-edge weight, never a hand-set width. A tinted ground is quiet enough for a working screen; an inner glow is louder and in product needs a recorded reason.

**Edge.** A ring inside the shadow sits quieter than a border beside rows parted by hairlines, and moves with the shadow as one definition.

**Levels, at most.** A ceiling, not a target: a project ships only the levels it has a job for. Editorial pages mostly have nothing to pick up, so `elevation.raised` has no job; inventing one makes cards look liftable when they aren't. Product's dense screens hold draggable, sticky, floating and modal things at once.

**Buttons.** A button sits in the flow, so it is flat. On an expressive landing page the one primary call to action may lift a step as the page's one raised accent, its own solid fill serving as its edge; a shadow on every button is a shadow on none.

**Shadow strength.** Stronger shadows buy separation on busy screens at the cost of calm; past a point the eye reads a shadow as a shape. In every preset, if you can point at the shadow as a shadow, it's one step too strong for editorial.


## Building it for a project

**1. Classify every real component**, not a hypothetical list:

```
One object, or a region layout's table gives a surface?  no  → on the page, divided as that table says. Stop.
Scrolls with its neighbours, part of the page flow?      → elevation.flat. Edge or surface step. Stop.
Picked up, dragged, or stuck while content passes under? → elevation.raised
Summoned over content, dismissed on its own?             → elevation.floating  (no scrim; inset from the window)
Blocks everything until answered?                        → elevation.overlay   (with scrim)

Then, for raised and above, the material:
  Preset allows translucency here?                                   no  → material.opaque
  Content keeps moving under it, and seeing it helps?                no  → material.opaque
  Holds reading copy?                                                yes → material.opaque
  Carries text below text.primary over an unknown backdrop?          yes → the defensive tier
  It or an ancestor moves while the material is drawn?               yes → split mover and surface, or defensive
  Over another translucent surface?                                  yes → a tier gap, or opaque
  Otherwise → material.translucent at the tier its backdrop gives (depth.material-follows-the-backdrop).
```

**2. Build each level as a bundle**: surface from the colour guide (`surface.raised`, `surface.inverse`, the dark lift from the dials), edge from `border.default` or `border.layered` at `hairline.object`, shadow per `depth.shadow-is-one-light` at the preset's strength, layer from the layout guide's `z.*` ladder; one shadow per level per theme.

**3. Derive the dark theme separately**: lift each surface by the dial's step, rebuild the shadow at dark opacities with a weaker highlight, and check the edge alone still separates each level from the one below.

**4. Add materials last**, each with its opaque path (`depth.material-has-an-opaque-path`), counted against the budget.

**5. Measure** every text tier on every translucent surface against its worst backdrop (`depth.translucency-keeps-contrast`) with `contrast.mjs --over`; the focus ring at 3:1 on each level's surface.

**6. Ask the choices made once** and record the answers.

→ Bundle tables, shadow derivation and the dark recipe: `domains/depth/elevation-recipes.md`. Tiers, tint, compositing, strokes, glows and sheens: `domains/depth/translucent-materials.md`. The same as CSS and tokens: `reference/web/depth/elevation.md`, `reference/web/depth/materials.md`.

## Auditing existing code

Start from the setup scan's `Shadows` and `Backdrop filters` tables, then the searches in `reference/web/depth/audit.md`. Evidence per law:

- **`depth.level-follows-behaviour`.** Distinct shadows clustered: more than levels means improvised ones, each stray with its file. For each component above flat, the four parts together: a floating shadow on a flat element, a lift with no layer.
- **`depth.floating-layers-stand-apart`.** Floating panels flush to a window edge; a sheet that loses its edge or shadow when the page goes square or full-bleed.
- **`depth.card-is-one-object`.** Per screen, every edged or shadowed region and what it holds. A card round a section, a list, a table or a single figure, a card inside a card or a panel, a tile per stat, a tinted strip behind a label, an icon on a tile — each is a finding. Screenshot the screen and count edges.
- **`depth.edge-says-where-it-ends`.** A shadow with no edge; an opaque edge on a translucent surface; edges with more contrast and with forced colours.
- **`depth.shadow-is-one-light`.** Glows posing as shadows, neutral black on a tinted ground, a shadow typed raw where a level's definition exists.
- **`depth.tone-follows-level`.** In dark, does each surface lift, or just its shadow? Is the page pure black? Two surfaces of one level at different tones, a card darker inside a panel than on the page.
- **`depth.translucency-is-earned`, `depth.material-follows-the-backdrop`.** Each translucent surface against the dial and the never-list; its tier against its backdrop; blur without a saturation correction.
- **`depth.translucency-keeps-contrast`.** Every text tier against the worst composite; moving ancestors of each translucent surface.
- **`depth.one-blur-per-stack`.** What each translucent surface can overlap.
- **`depth.scrim-means-modal`.** A modal without a scrim, a menu with one; focus after closing a dialog opened from a menu item, a shortcut and a deleted row.
- **`depth.material-has-an-opaque-path`.** Both halves of less transparency, the contrast and forced-colours paths, after the theme rules; the shipped output, not the source.
- **`depth.agent-has-one-material`.** Every agent surface side by side, and the agent's material anywhere else.

## Writing back to DESIGN.md

- **`## Surfaces`** — the bundle table (`Level | Surface | Edge | Shadow | Layer`) in the project's names, per theme where surface or shadow differs, plus a material table (`Tier | Blur | Saturate | Tint | Fallback | Used on`) if it uses translucency. Write it on first build or audit; update it as levels change.
- **Dials chosen per product** — `button.finish` (the primary button finish dial), `agent.material` (the agent material dial), section panel framing, and the light-theme raised surface, under `## Surfaces`.
- **Proposed roles** — level surfaces the canonical list lacks (`surface.floating`, `surface.overlay`), marked `proposed`.

## Checklist

- [ ] Every surface is on one level, chosen by behaviour, with that level's surface, edge, shadow and layer moving together.
- [ ] Floating layers stand clear of every window edge and stay a layer over a page of any shape.
- [ ] Cards hold one object each; neither cards nor section panels box anything within them.
- [ ] Every surface above flat has an edge, translucent on unknown backdrops, kept when shadows go.
- [ ] Shadows are one light in layers, sized to what is behind, one definition per level.
- [ ] One level, one tone; each level steps the same way, lighter in dark; stacking never darkens.
- [ ] Translucency only where content passes under and seeing it helps.
- [ ] Blur and tint follow how little is known of the backdrop; every blur restores its colour.
- [ ] Text on translucency clears contrast over the worst backdrop, from the tint alone.
- [ ] At most one meaningful blur per stack; the upper surface a tier apart.
- [ ] Only overlays bring a scrim; a closed modal returns focus to its opener.
- [ ] Every material has an opaque default path; less transparency drops it whole, more contrast strengthens the edge.
- [ ] Every agent surface wears the one agent material, and nothing else does.
