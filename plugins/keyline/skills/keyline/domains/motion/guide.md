# Interface Motion

Motion in an interface has one job: **make a change legible.** Not to delight, not to demonstrate craft. Something opened, moved or was chosen, and the animation lets the user follow it. If removing an animation leaves the user no less clear about what happened, remove it.

The constraint also makes the few places motion *is* spent land hard, because nothing around them competes. The laws hold under every preset; the dials are where an essay, a dashboard and a launch page legitimately differ.

## Before you start

Reads `DESIGN.md` `## Motion`.

## Laws

### `motion.confirms-a-change` Motion confirms a change, or it goes

*Was motion law 1.*

**Every animation answers "what just changed?", and one that answers nothing is removed, not shortened; nothing animates to attract attention, and nothing loops except to report a state still in progress.**

Motion is the strongest attention signal an interface has; spent on nothing, it trains the eye to ignore it, and the animation that matters — a save confirming, a row arriving — goes unseen. A pulsing "New" badge beside a live sync indicator is the classic: the user tunes out both. A spinner, a progress bar or a skeleton's shimmer loops because waiting is its state; any other loop is decoration, and is classed under `motion.exemptions-are-named` or removed.

The one exception is the item waiting on the reader — "your turn": a single finite loop may mark it, and stops once it has been seen. Whether a preset allows it is the waiting-item loop dial.

→ Why each dial sits where it does: `domains/motion/ladder-and-curves.md`.

### `motion.paused-means-still` A live loop stops when the live state pauses

*Was motion law 1.*

**A loop that reports a live state moves only while that state is live: when it pauses, the loop stops or settles at rest, and only a progress indicator keeps moving through a wait.**

Still moving, a paused recorder's level bars claim it is still listening. Paused settles; it doesn't freeze: a loop stopped mid-cycle leaves a peak that looks like a glitch, so it holds a low resting frame, or a travelling stroke stops and dims. What the paused state then offers the reader, and how a live indicator turns into the action that ends it, are the agents pattern's (`domains/patterns/agents-and-drafting.md`).

→ On the web: `reference/web/motion/hover-and-press.md`, live indicators.

### `motion.duration-follows-area` Duration grows with how much of the screen changes

*Was motion law 2.*

**Duration is set by how much the eye has to re-read, never by how important the element feels, and every tier is strictly longer than the one below it.**

Tie it to importance and the primary button gets a long flourish and the navigation a short one: the most-used control is the slowest, and nothing feels like one system. A tooltip that outruns a drawer puts the ladder upside down, an open issue whatever the numbers.

| Role | What changes |
|---|---|
| `duration.instant` | A pressed element's own response; a focus ring |
| `duration.micro` | One property with no position — opacity on hover |
| `duration.state` | One small element — colour, background, icon swap, small transform |
| `duration.popover` | A small element *and* its surroundings — a menu, a hover card, a toast |
| `duration.overlay` | A large region entering or collapsing — a sheet, a panel, a reveal |
| `duration.theme` | Everything on the page at once |

An element tied to a larger change takes its tier: a disclosure chevron runs at `duration.popover` and lands with the panel opening below it. Hover is no exception: its tier follows the area washed (`motion.hover-fades-both-ways`). The page transition, `duration.route`, is the one tier size doesn't set; `motion.never-waits` caps it. The numbers are dials; the ordering is not.

**`duration.theme` runs only when the reader switches the theme**, and everyday colour transitions sit out a theme change and never include the page background: otherwise a theme that follows the system changes with no switch to hold, and every control cross-fades at its own duration while the page around it snaps.

→ The ladder's reasoning and a derivation from a messy codebase: `domains/motion/ladder-and-curves.md`. On the web, the theme cross-fade: `reference/web/motion/presence-and-travel.md`.

### `motion.never-waits` Nothing repeated waits on an animation

*Was motion law 3.*

**Anything a user does many times a session never waits on motion: feedback starts on the input itself, every transition can be interrupted, and anything on the path to content is capped and usable from its first frame.**

An animation is watched the first time and endured the fortieth: a tab switch that slides is charming once and a tax by lunchtime, and a dialog that ignores clicks until its exit completes turns a double-click into a missed one.

- **Press feedback lands as the press begins**, at `duration.instant` — when the finger or the button goes down, not on release; waiting for the release feels dead.
- **Controls stay live while animating:** a new target re-targets the motion in flight, never queues behind it (`motion.retargets-from-where-it-is`).
- **A page transition sits between "I clicked" and "I can read":** never longer than `duration.overlay`, the incoming page interactive from its first frame. Whether it fades, slides or doesn't run is the page transition dial.

What slow work shows while it runs is the patterns guide's (`patterns.slow-work-says-so`); this law is only that motion never adds to the wait.

### `motion.exemptions-are-named` Off-ladder motion names its exemption

*Was motion law 4.*

**The ladder is for state; anything longer is classed as subject, set piece or ambient, and the class is written down beside it.**

Forced onto the ladder these get worse; unclassed, a long flourish ends up on a menu.

| Class | What it is | What it must earn |
|---|---|---|
| Subject | The motion *is* the content being looked at — a dissolve between photographs, a chart drawing itself once | It isn't chrome reporting a change; the same component's *state* changes stay on the ladder |
| Set piece | A greeting, a first-run sequence, a launch moment | `motion.set-pieces-play-once` |
| Ambient | A background loop in a hero | Never behind text being read, paused off screen, absent under reduced motion, and only where the preset allows ambient loops. Where nothing can pause it off screen, it is finite — a few iterations, then rest — or removed |

The test for all three: **would a user see this more than a handful of times a session?** If yes, it's state, and on the ladder. A timer — a toast's auto-dismiss — is not motion, and sits outside the ladder altogether.

### `motion.one-curve-no-overshoot` One standard curve; colour never overshoots

*Was motion law 5.*

**Everything that moves shares one standard curve, colour and opacity share one of their own, and nothing passes its target on colour, opacity or a property with a floor.**

One shared curve makes unrelated elements moving together feel like one mechanism; the urge for a second curve is the urge for a spring, where character belongs (`motion.retargets-from-where-it-is`).

Colour has no mass, so overshoot on a background is a wobble in the light; opacity stops at full, so overshoot is a wasted tail that mistimes the fade. On a property with a hard floor — a blur or brightness toward nothing, a radius toward zero, a scale that mustn't invert — the platform clamps rather than errors, and the track *stalls* for its last few frames, which is hard to trace. **Check what else rides the curve:** position with opacity is fine; add a filter and the whole track needs a curve that never passes its target (`ease.floor`). Whether `ease.standard` overshoots is a dial; this law bites only where it does.

→ Why each preset's curve sits where it does, and `ease.floor`: `domains/motion/ladder-and-curves.md`. On the web: `reference/web/motion/tokens.md`.

### `motion.retargets-from-where-it-is` What can change target continues from where it is

*Was motion law 6.*

**Anything the user can grab, or that can change target mid-flight, continues from where it is and how fast it is moving rather than restarting or queuing, and that physics moves position, size and scale only, never opacity or colour.**

A fixed curve restarts from a standstill at each new target, so a highlight chasing the pointer across five items stutters five times; a spring keeps its velocity. **If the user could grab it, or it could change target mid-flight, it's a spring**, and so is anything interrupted before it lands. A spring is named for how it feels (`spring.snappy`, `spring.soft`), never by its numbers: `spring-400-30` says nothing about when to reach for it. Opacity splits out as its own short tween, because a spring's overshoot on opacity hitches at the tail of every fade.

Springs are wrong for discrete flips with no travel, for anything that must land in step with a fixed curve, and for long distances at low stiffness: a soft spring across a whole screen takes over a second and feels broken.

→ The two spring vocabularies, tuning by symptom, squash and stretch: `domains/motion/ladder-and-curves.md`. On the web, real springs and where a plain transition is enough: `reference/web/motion/tokens.md`.

### `motion.exits-get-out-of-the-way` Exits get out of the way

*Was motion law 7.*

**Closing is faster than opening, flat and accelerating away — no spring, no overshoot — and it travels less far.**

Opening answers the user's intent and can afford character; closing comes after they've moved on, so a bounce reads as reluctance and stands in their way, and a disappearing element needn't travel the full distance. The law is for things leaving; a hover wash fading behind a pointer that has already moved on stands in nobody's way (`motion.hover-fades-both-ways`).

→ The ratios behind the exit duration dial: `domains/motion/ladder-and-curves.md`, exits. The Glass menu's open and close: `glass/motion/guide.md`.

### `motion.identity-travels` Where identity persists, the element travels

*Was motion law 8.*

**When the same thing is on screen before and after a change, it travels between the two places rather than fading out in one and in at the other.**

A card becoming its detail view, a thumbnail becoming the open image, a row moving to its new group: the eye follows one object instead of matching two. Where the two ends differ in shape, two elements sharing a centre cross-fade, each at its own aspect, rather than one stretching into the other's box. A rolled-back move travels back the same way, so the reader sees it go rather than finding it there later.

The switch between views keeps the reader's place (`layout.view-choices-reset`); motion owns only the travel. A shared element is the wrong tool for a lone item, items that reflow while hovered, items in different scroll containers, and a grid crossed diagonally. A group's hover may also use one indicator that glides between items (the hover indicator dial).

→ Layout switches, presence and the gliding indicator: `domains/motion/patterns.md`. On the web: `reference/web/motion/presence-and-travel.md`.

### `motion.hover-keeps-layout` Hover never moves layout

*Was motion laws 1 and 9.*

**Hover never moves layout: no element under or beside the pointer changes size, weight, border width or place in the flow, so nothing the pointer points at shifts.**

A row that grows a pixel of border, a label that turns bold, a button that gains an icon on hover each push their neighbours, and the pointer ends up over something else. Weight never changes on hover: a heavier weight sets wider, so a label turning bold widens and shifts everything beside it; an edge that appears on hover is there at rest, transparent; a filled icon is the same silhouette with its interior painted; a live indicator and the action it turns into share one box.

Whether the hovered thing itself rises is the card hover dial, not this law: a lift moves nothing else.

→ Card hover and the hover indicator: `domains/motion/patterns.md`. On the web: `reference/web/motion/hover-and-press.md`.

### `motion.hover-fades-both-ways` Hover is seen, and fades both ways

*Was motion laws 2 and 7.*

**A hover state is plainly visible against rest, and it fades in and fades out, never snapping either way; its leave may run longer than its arrival.**

A hover nobody can see is no feedback, and a hover that snaps on, or snaps off when the pointer leaves, flickers across a list. The hover surface clears rest by a step the eye catches in both themes; a step from secondary to primary text alone isn't one (`color.state-not-colour-alone`). Its tier is set by area: a row swept in bulk stays short, or a fast pointer leaves a trail; a card the eye rests on takes longer, or the change looks instant. The leave runs on its own timing because the pointer has already moved on, so a sweep across a board fades behind it instead of strobing. Only the properties that change animate (`motion.animate-without-reflow`), so the leave is as predictable as the arrival.

→ The hover timing dials, for a card and for a row, and why: `domains/motion/ladder-and-curves.md`. On the web: `reference/web/motion/hover-and-press.md`.

### `motion.hover-reaches-every-input` Hover gets intent, and never only hover

*Was motion law 14.*

**Hover is drawn only for a pointer that can hover; whatever hover reveals, focus reveals too and touch reaches another way; and a hover-opened element survives the gap to it, its close delayed and never its open.**

A touch screen that fires hover on tap leaves a stuck hover state, so hover is gated on what the pointer can do, not on the window's width (where a component forks for touch is `layout.fork-on-interaction-not-arrangement`). Without a grace period, a hover menu closes in the gap between trigger and panel. Any timer driving what's on screen is cleared when its component goes and reset on navigation, or a menu opened on one page reopens on the next. Delay the *close*, never the open (`motion.never-waits`). A tooltip is the one exception: it opens on the platform's or component library's own delay and placement, which Keyline doesn't override, so tooltips don't flash as the pointer crosses a toolbar. How long the grace runs, or whether a bridge stands in for it, is the hover close grace dial.

→ Hover intent: `domains/motion/patterns.md`. On the web, the pointer gate and the timer: `reference/web/motion/hover-and-press.md`.

### `motion.reduced-motion-substitutes` Reduced motion is a branch with a substitute

*Was motion law 10.*

**Every animated component reads the reader's reduced-motion setting and takes its own reduced path that still shows the change; a global off switch is a regression.**

The setting exists because large-area and accelerating motion causes nausea and dizziness, not to remove visible state: switching every animation off strips the signals with the decoration, and a menu appears with no sign it opened. For each animation, find the cheapest thing that still communicates its change. Anything started from code — a programmatic scroll, an imperative animation, a canvas loop — doesn't read the setting on its own; pass it in. A library-wide setting is a floor, not the plan.

→ The substitution table and testing: `domains/motion/guards.md`. On the web: `reference/web/motion/guards.md`.

### `motion.never-owns-visibility` Motion never owns whether content is visible

*Was motion law 11.*

**Anything hidden until an animation runs resolves to visible whenever that animation can't run** — no script, no trigger, reduced motion, print, or an element too tall to trip its trigger.

The failure is not a plainer page but a correct document the reader can't see. The usual causes: a trigger threshold a very tall section can't reach, and a state set outside the framework, which a re-render rewrites away. So a reveal is one-shot (re-animating on scroll-back is nauseating), re-armed on client navigation, and has a visible end state for every reader its trigger can miss. A collapsible keeps its content in the document while it animates shut (`layout.collapsed-content-stays`).

→ Which reader each guard saves: `domains/motion/guards.md`. On the web: `reference/web/motion/guards.md`.

### `motion.scroll-work-once-a-frame` Scroll work runs once a frame, and never hides what it can't bring back

*Was motion law 12.*

**Each scroll-driven behaviour measures at most once per drawn frame, and anything toggled by scroll direction has a dead zone and is always restored at either end of the page.**

One measurement per painted frame is the most that can show; a time-based throttle is either faster than the frame rate, wasting work, or slower, dropping frames. A dead zone of a few pixels stops trackpad jitter toggling a collapsing header forever, and the ends come first, or a small upward scroll near the foot leaves a collapsed bar over the footer. Whether it may collapse at all on touch is `layout.fork-on-interaction-not-arrangement`.

→ The scroll shape, hysteresis and scroll spies: `domains/motion/performance.md`. On the web: `reference/web/motion/performance.md`.

### `motion.animate-without-reflow` Animate what doesn't re-lay-out; escalate one element, never a view

*Was motion law 13.*

**Animate properties that move without re-laying-out the page, name every property that animates, animate a layout property only where nothing else reflows, and move one decorative element to a separate drawing surface, never a view.**

Size and position in the flow lay out on every frame, for the element and possibly its siblings; transform and opacity don't. "Animate everything" catches properties you never meant, including layout ones a parent adds later, and makes a hover's leave unpredictable. Animating a size is defensible only where nothing reflows, as on one out-of-flow element that ignores the pointer; otherwise scale it. The moving wrapper and a translucent surface are separate elements (`depth.translucency-keeps-contrast`).

Escalation is for one travelling element with no semantics of its own, never a view of tiles, whose semantics a drawing surface can't carry and whose textures cost hundreds of megabytes; its setup fails quietly into the ordinary element, the path reduced motion already takes.

→ Why, and escalating: `domains/motion/performance.md`. On the web: `reference/web/motion/performance.md`.

### `motion.set-pieces-play-once` Set pieces play once and block nothing

*Was motion law 15.*

**A set piece plays at most once, is decided before the first frame, skips for deep links and reduced motion, and never covers content or waits on anything: any input ends it at once.**

Its long budget is defensible only because it never recurs: a sweep across the home page the first time it loads, never replayed. How many a preset allows is the set pieces dial; whether "once" means once a session or once ever is chosen per set piece and recorded. It is decided before the first frame, because a component decides a frame too late and the page flashes; "seen" is recorded when it *completes*, or the write cancels the animation it records. Focusing the skip link, pressing a key or following a link ends it at once, and the page underneath is already there and usable.

→ The gate and the "seen" bookkeeping: `domains/motion/guards.md`. On the web: `reference/web/motion/guards.md`.

## Dials

| Dial | editorial | product | expressive |
|---|---|---|---|
| `duration.instant` | 0 | 0 | 0 |
| `duration.micro` | 100ms | 80ms | 120ms |
| `duration.state` | 150ms | 100ms | 200ms on entrances and single controls; a row's hover is the row hover timing dial |
| `duration.popover` | 200ms | 150ms | 280ms |
| `duration.overlay` | 300ms | 200ms | 450ms |
| `duration.theme` | 400ms | 250ms | 600ms |
| Page transition: fade · none · slide | fade, opacity only, 250ms | fade, opacity only, at `duration.overlay`; none where it would run under ≈ 200ms | fade, 400ms; a slide only where routes have a real order (was motion law 3) |
| Exit duration, menu or popover · sheet or panel | 130ms · 200ms | 100ms · 130ms | 180ms · 280ms (was motion law 7) |
| `ease.standard` | `cubic-bezier(0.22, 1, 0.36, 1)` — no overshoot | `cubic-bezier(0.2, 0, 0, 1)` — no overshoot | `cubic-bezier(0.34, 1.2, 0.64, 1)` — slight overshoot (was motion law 5) |
| `ease.colour` · `ease.exit` | `ease` · `ease-in` | `ease-out` · `ease-in` | `ease` · `ease-in` |
| Springs (bounce / settle) | `snappy` 0.15 / 0.35s · 400 / 34, `soft` 0.2 / 0.45s · 260 / 26, one `playful` 0.3 / 0.5s · 300 / 24 | `snappy` 0 / 0.25s · 600 / 49, for drag, throw and a re-targeting indicator only | `snappy` 0.2 / 0.4s · 380 / 31, `soft` 0.3 / 0.6s · 180 / 19, `playful` 0.45 / 0.7s · 220 / 16 (was motion law 6) |
| Squash and stretch | once, as the one `playful` beat | never | on menus throughout |
| Reveal-on-scroll | 8px travel, `duration.overlay`, no stagger | none | up to 24px, stagger ≤ 80ms, whole group ≤ 600ms |
| Press feedback | scale 0.96 on small controls; wider than ≈ 200px, scale 0.98 or a 1px nudge | `surface.pressed` step, no scale | scale 0.92–0.95; wider than ≈ 200px, scale 0.98 or a 1px nudge |
| Card hover: wash · lift | a wash; no travel | a wash; no travel, no shadow change | a wash; a lift ≤ 4px on primary navigation only (was motion law 1) |
| Hover timing on a card or large surface | 200ms in · 250ms out | 200ms in · 250ms out | 280ms in · 350ms out |
| Hover timing on a row or list item | `duration.micro` in · `duration.state` out | `duration.micro` in · `duration.state` out | `duration.micro` in · `duration.micro` out |
| Hover indicator in a group: a wash on the hovered row · one indicator that glides between rows | a wash on the hovered row | a wash on the hovered row | one indicator that glides between rows (was motion law 9) |
| Hover close grace | ≈ 100ms, or a bridge where trigger and panel touch | as editorial | as editorial (was motion law 14) |
| Icon state change | the filled twin cross-fades in place at `duration.state` on `ease.colour` | as editorial | as editorial (was motion law 9) |
| Set pieces | at most one on the site | at most one: a single named moment on a first load, never replayed | a few, each named (was motion law 15) |
| Waiting-item loop | none | allowed | as product |
| Skeleton shimmer | none: the skeleton holds still | a slow sweep, at most one every ≈ 2s | as product |
| Ambient loops | none | none | a hero only (was motion law 4) |
| Sound | absent, or opt-in behind a visible toggle | absent | opt-in, default off, visible toggle |

**Chosen once.** Good products go both ways on this, so no preset has a default: `init` asks, and `DESIGN.md` records the answer.

| Choose at init | Options | From |
|---|---|---|
| Set piece replay, per set piece | once a session · once ever, persisted | (was motion law 15) |

The presets move the tiers together, so `motion.duration-follows-area`'s ordering survives any row. Each set piece, waiting-item loop and ambient loop is a named entry in `DESIGN.md` with its `motion.exemptions-are-named` class; exceeding the preset's allowance is a decision with a reason, not a drift. Progress indicators, and live-state indicators while the state is live, are allowed under every preset by `motion.confirms-a-change`; the loop dials govern only the loops beyond them. The skeleton shimmer dial is the one exception: the law permits a shimmer, and the dial says whether a preset spends it and how fast.

**Card hover.** A wash names only the surface's colour (and its edge colour, if that moves), never a travel or a shadow: a card that rises or darkens its shadow under the pointer claims it moved, or can be picked up. `expressive` lets primary navigation lift, because there the travel is the invitation.

**Hover indicator.** Both options mark the hovered item, never the current one, whose mark stays put (`color.one-current-item`). The gliding indicator re-targets on a spring (`motion.retargets-from-where-it-is`) and is one shape, so it can't flicker the way per-item fades do across a row of icons; it costs a measured, layered build (`domains/motion/patterns.md`), and a fluent user in a dense list reads a plain wash faster.

**Icon state change.** Which glyph a mark shows at rest and when current is the type guide's icon state dial (`type.marks-match-their-text`); this row is only how the change moves. It runs at `duration.state` even when a route change sets it: the glyph sits in chrome that stays put while the page changes, so it is one small element, not part of the larger change (`motion.duration-follows-area`). Fill that distinguishes nothing is just weight: marks that can't take a fill — a brand's official solid mark, a chevron with no interior, a lone toggle with nothing to be picked out from — signal another way.

**Page transition.** Its duration is the role `duration.route`, capped by `motion.never-waits`. It is latency the user blames on the product, so it is opacity only wherever it fades. Below about 200ms a full-viewport fade looks like a rendering glitch, so a preset too short for that drops it rather than shortening it.

**Exit duration.** A dialog takes the sheet or panel value. Its scrim leaves with it, fading out over the dialog's exit on `ease.exit`, and takes no input from the moment the close begins, so a click during the fade reaches the page (`motion.never-waits`). Where focus goes on close is `depth.scrim-means-modal`'s.

**Springs.** Each spring is given in both vocabularies: bounce / settle, then stiffness / damping at mass 1 (`domains/motion/ladder-and-curves.md`, springs).

**Press feedback.** `product` steps the surface because a toolbar of twenty shrinking buttons is noise. A control wider than about 200px takes the smaller press in any preset that scales: at the small-control scale a full-width button loses about 15px and reads as collapsing, not pressed.

**Skeleton shimmer.** A shimmer is a loop reporting a wait, so `motion.confirms-a-change` permits it; this dial says whether a preset spends it, and how fast. A slow sweep with a rest between says the region is still coming; a continuous one strobes across every placeholder on the screen at once. `editorial` keeps its skeleton still: a reading page spends no motion it can do without. When a skeleton shows, and how long it stays, is the patterns guide's waits dial.

→ Why each dial sits where it does: `domains/motion/ladder-and-curves.md`. Sound's rules: `domains/motion/patterns.md`. Glass's values: `glass/motion/guide.md`.

## Building it for a project

1. **Read the preset and its areas.** A `product` app with an `expressive` marketing area gets two ladders; the area's paths say which a file uses.
2. **Inventory what moves**, built or planned, with what each changes and how much screen it covers. The ladder comes from this list, not a token file.
3. **Assign tiers by area** (`motion.duration-follows-area`), promoting anything tied to a larger change. What doesn't fit is a stray to snap or an exemption to class (`motion.exemptions-are-named`); nothing is left unclassed.
4. **Take the preset's numbers** and reconcile the project's existing clusters with them (`domains/motion/ladder-and-curves.md`, deriving a project's ladder). Confirm the tiers strictly ascend.
5. **Fix the curves.** One `ease.standard`, one `ease.colour`, `ease.exit` only if exits differ. If the standard curve overshoots, find every track carrying a filter or floored property (`motion.one-curve-no-overshoot`).
6. **Name only the springs the inventory needs**, by character; with no drag and no re-targeting indicator, maybe none.
7. **Settle hover:** the card hover, hover indicator and hover timing dials, and a focus and touch path for everything hover reveals.
8. **Write the reduced path for every inventory row** (`motion.reduced-motion-substitutes`), and the visible end state for everything that starts hidden (`motion.never-owns-visibility`).
9. **Ask the choices made once** and record the answers.
10. **Emit tokens in the project's mechanism** (`reference/web/motion/tokens.md` on the web).

→ The reasoning behind the dials, and a derivation from a messy codebase: `domains/motion/ladder-and-curves.md`.

## Auditing existing code

Collect evidence, then report. The searches are in `reference/web/motion/audit.md`. Evidence per law:

- **`motion.confirms-a-change`, `motion.paused-means-still`.** Every loop, and what it reports; live loops with no paused branch.
- **`motion.duration-follows-area`.** Each duration as a tier, a stray or an unclassed exemption; tiers that don't strictly ascend; a whole-page colour transition outside the reader's theme switch.
- **`motion.never-waits`.** Press feedback on release; controls that ignore input while animating; a page transition over `duration.overlay` or blocking input.
- **`motion.exemptions-are-named`.** Off-ladder motion with no class in `DESIGN.md`.
- **`motion.one-curve-no-overshoot`.** More distinct curves than the preset's two or three; an overshooting curve on colour, opacity or a track with a filter.
- **`motion.retargets-from-where-it-is`.** A highlight or dragged item on a fixed curve; opacity riding a spring.
- **`motion.exits-get-out-of-the-way`.** Exits on springs, or slower than their entrances; entrances accelerating in.
- **`motion.identity-travels`.** One object fading out and another in where it could travel; one end stretched to the other's aspect.
- **`motion.hover-keeps-layout`.** Hover that changes weight, border width, size or content; cards that lift where the preset says wash.
- **`motion.hover-fades-both-ways`.** Hover that snaps on or off; a hover hard to see against rest; an "everything" transition.
- **`motion.hover-reaches-every-input`.** Hover styles outside the pointer gate; hover-only reveals; timers never cleared.
- **`motion.reduced-motion-substitutes`.** Animated components with no reduced branch; a global off switch; programmatic scrolls and animations with no branch.
- **`motion.never-owns-visibility`.** Hidden initial states with no visible end for every missed trigger.
- **`motion.scroll-work-once-a-frame`.** Scroll handlers that measure per event or toggle without a dead zone.
- **`motion.animate-without-reflow`.** Layout properties animated in the flow; a view escalated to a drawing surface.
- **`motion.set-pieces-play-once`.** Set pieces decided after paint, replayed, covering content, or recording "seen" on start.

Then walk it with reduced motion on, and with scripts off, for anything that never appears or appears with no sign it opened. Check hover states on *leave* as well as enter; the leave state is where transition mistakes live.

## Writing back to DESIGN.md

Under `## Motion`: ladder rows (role, name here, value, used for); curves; springs by character; the hover choices (card hover, hover indicator, timing); the reduced-motion policy in a sentence; each off-ladder entry as a row in the **Named exemptions** table (exemption, values, why — its `motion.exemptions-are-named` class and where it plays), which the detector reads; the answers to the choices made once; the sound policy, if any.

Under `## Decisions`, besides moved dials: a set piece added, a hover lift where the preset washes, sound turned on.

## Checklist

- [ ] Every animation answers what changed; nothing loops but progress, a live state, or the one waiting item.
- [ ] Live loops stop or settle at rest when their state pauses.
- [ ] Durations follow area, and every tier is longer than the one below.
- [ ] Repeated actions never wait: feedback on input, interruptible, page transitions capped.
- [ ] Every off-ladder motion is classed and recorded.
- [ ] One standard curve; nothing overshoots on colour, opacity or a floored property.
- [ ] Anything grabbed or re-targeted continues from where it is, on a spring; opacity never springs.
- [ ] Exits are faster, flat and travel less.
- [ ] Persistent things travel between their places.
- [ ] Hover never moves layout.
- [ ] Hover is visible against rest and fades in and out.
- [ ] Hover is gated to hovering pointers, mirrored by focus and touch, and survives the gap.
- [ ] Every animated component has a reduced path that still shows the change.
- [ ] Nothing stays hidden when its animation can't run.
- [ ] Scroll work runs once a frame; direction toggles have a dead zone.
- [ ] Nothing animates layout in the flow; every animated property is named.
- [ ] Set pieces play once, are decided before paint and block nothing.
