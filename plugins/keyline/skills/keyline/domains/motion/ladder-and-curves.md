# Ladder, curves and springs

The reasoning behind the numbers in the motion guide's `## Dials`, and how to derive a project's ladder from what it already ships. The values themselves live only in the dials. On the web, the curves and springs in code and the ladder as tokens are in `reference/web/motion/tokens.md`.

## Why area, not importance

The eye needs time in proportion to the distance it travels and the area it re-reads: a background colour changing under a 40px button is one fixation, a panel sliding in is a new region to parse, and the whole page changing colour is a re-read of everything.

The page transition, `duration.route`, is the one tier area doesn't set: `motion.never-waits` caps it, and the page transition dial's note says when it fades and when it doesn't run.

**If unsure which tier, it's `duration.state`**, which does most of the work in every preset. `product` is shortest because its user is fluent and repeats everything; `expressive` is longest on entrances because they are usually seen once.

**Above ~150ms on a hover state**, a fast pointer across a list or a dense table leaves a visible trail. That caps both ends of anything hovered in bulk, the leave included, in any preset: the row hover timing dial leaves at `duration.state` only where that tier sits at or under the cap, and `expressive` spends its longer `duration.state` on entrances and single controls. Above ~200ms, `editorial`'s `duration.state` makes reading chrome feel heavy.

**A large surface is the opposite case.** A row is a thin strip the pointer crosses; a card on a board is an area the eye rests on, and the same 80ms colour change across it looks instant, not smooth. The area sets the tier here as everywhere, so the card hover timing dial runs longer than a row's in, and longer still out: the pointer has already left, the fade blocks nothing, and a sweep across the board fades behind it instead of strobing (`motion.hover-fades-both-ways`). What a card's wash may change is the card hover dial's note.

## Exits

An exit runs at about two-thirds of its entrance, on `ease.exit` (accelerating away, so the element reads as leaving rather than deleted), and travels about half the entrance's offset. Those ratios set the exit duration dial.

A spring entrance has no fixed duration to take two-thirds of; its exit is a short flat tween at the preset's exit duration. Glass's menu, a spring open and a much shorter close, is the worked case (`glass/motion/springs.md`).

## Curves

`editorial`'s curve decelerates hard and never leaves [0, 1], so it is legal on every property. `product`'s front-loads even more, so a 100ms transition has visibly arrived by 50ms, and doesn't overshoot either. `expressive`'s end control point above 1 overshoots slightly — physical on a transform, never a bounce — which costs `motion.one-curve-no-overshoot`'s floor check on every track.

**Where `ease.standard` overshoots, every floored track takes `ease.floor`** (`motion.one-curve-no-overshoot`; saturation toward nothing is floored too). `cubic-bezier(0.16, 1, 0.3, 1)` arrives as decisively without passing its target: the same intent, legal for the property, not a second character. Record it in `DESIGN.md` as a proposed role, `ease.floor`, if needed.

A project with more distinct curves than its preset's two or three (`ease.standard`, `ease.colour`, `ease.exit` if exits differ) has drifted: each extra curve is a stray to snap, or a spring that was never named.

## Springs

Two vocabularies describe the same physics:

- **`bounce` + `duration`**: `bounce` 0 is critically damped and `duration` is roughly the settle time, so arrival is predictable beside a fixed curve.
- **`stiffness` + `damping` + `mass`**: needed when the relationship between two springs is the point, as in squash and stretch.

For intuition rather than conversion, damping ratio ζ = damping ÷ (2 · √(stiffness · mass)), and bounce ≈ 1 − ζ. Tune each spring in one vocabulary. The springs dial gives each preset's springs in both.

| Character | Used for |
|---|---|
| `spring.snappy` | A shared element re-targeting; a dragged item released |
| `spring.soft` | A panel or card entering |
| `spring.playful` | The one delight beat |

`snappy` stays near the floor of "perceptibly springy": a highlight is a thing moving, not arriving, and one that settles at every stop draws attention to itself instead of what it marks. `product` keeps springs to real momentum — a dragged card, a thrown sheet, a re-targeting indicator — because a fluent user notices a spring's variable settle time; its entrances are tweens. `editorial`'s one `playful` spring is one delight beat: against restraint, one exuberant interaction reads as craft, three as a template.

The opacity split out of a spring (`motion.retargets-from-where-it-is`) runs at `duration.micro` on `ease.colour`, beside the spring that moves the element.

### Tuning by symptom

Change one control at a time.

| Symptom | Fix |
|---|---|
| Floaty, slow to commit | ↑ stiffness, or ↓ duration |
| Wobbles too many times | ↑ damping, or ↓ bounce |
| Snaps, feels mechanical | ↓ damping slightly |
| Slow to start moving | ↓ mass |
| Too eager, no weight | ↑ mass |
| Flickers at the end of a fade | opacity is still on the spring — split it out |
| Takes over a second across a long distance | raise stiffness with distance, or use a tween |

### Squash and stretch

A light, underdamped spring on the grow axis (high stiffness, low damping, mass below 1) and a stiffer, heavily damped one on the cross axis: through the overshoot the element is briefly taller and narrower, then settles — the animation principle from physics, interruptible for free, with deformation reading as mass. Travel on the grow axis rides the same spring as its scale, or the anchored edge detaches from the trigger mid-flight. Where a preset spends it is the squash and stretch dial; Glass's tuned pair, and how it was arrived at, is in `glass/motion/springs.md`.

## Deriving a project's ladder from its code

A worked case: a codebase with 31 distinct durations.

1. **Cluster by value and by what moves.** 150ms, 160ms and 175ms are all hover colours: one tier. 300ms and 350ms are both drawers: one tier. A lone 1200ms is a toast's auto-dismiss, a timer rather than motion, so out of scope.
2. **Name each cluster's role** by the area it changes, not its name in code: a `--slow` token on every tooltip is `duration.popover`.
3. **Compare with the preset.** A consistent cluster within ~20ms of the dial keeps its value, recorded, because users already know its rhythm; a scattered one snaps to the dial.
4. **Check the ordering** (`motion.duration-follows-area`): here, tooltips (popover) that outrun drawers (overlay).
5. **Class what's left** (`motion.exemptions-are-named`) or list it as a stray.
6. **Write it to `DESIGN.md`** with the counts: *"`duration.state` → `--dur-fast` 150ms; 42 uses; 9 strays at 160–180ms snapped."*

The ladder as tokens — custom properties, a Tailwind theme, a JS theme object — with a worked file for a fictional bookkeeping app: `reference/web/motion/tokens.md`.
