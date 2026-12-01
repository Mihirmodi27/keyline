# Motion patterns

How the motion laws come out in the moves every interface makes: hover, press, opening and closing, travelling between layouts, changing theme, and sound. Each section is platform-neutral; its code for the web is in `reference/web/motion/`, named beside it. How one kind of screen uses these — a shell's navigation, an agent's live output — is that screen's pattern in `domains/patterns/`.

## Hover on a card

The card hover dial sets wash or lift. A wash steps the surface colour toward the hover surface, and the edge colour only where the dial's note allows (`motion.hover-keeps-layout`), arriving and leaving on the card hover timing dial's two values (`motion.hover-fades-both-ways`); the arrival sits on the hovered state and the leave on the resting one, so each direction takes its own time. A table row or list item takes the same wash on the row hover timing dial. Why a wash, and the timings: `domains/motion/ladder-and-curves.md`.

→ On the web: `reference/web/motion/hover-and-press.md`, card hover.

## The shared highlight

The second option of the hover indicator dial: one indicator per group, travelling in position and size to whichever item is hovered or focused, instead of a wash on each item. It never remounts. Six details, each a bug without it:

- **It takes its first position without travelling**, or it flies in from the corner on first paint.
- **It is measured relative to the group it lives in**, not the screen, or a scroll between measuring and drawing throws it off.
- **It sits behind the items but inside the group's own layer**, so it can't drop behind the group's surface.
- **It ignores the pointer**: it sits under the pointer by definition, and would otherwise steal the enter event and oscillate.
- **Focus moves it as hover does**, so keyboard users get the same feedback (`motion.hover-reaches-every-input`).
- **Leaving is detected on the group, not the items**: per-item leave fires in the gaps and blanks the indicator between items.

Its position rides `spring.snappy`, with its opacity split out (`motion.retargets-from-where-it-is`). Its reduced path is in the substitution table (`domains/motion/guards.md`).

A tooltip rides the same state on one axis: an outer element travels to the item's centre, and an inner one is offset statically by half its own width, so the animated value is a plain coordinate rather than a mix of units.

→ On the web: `reference/web/motion/hover-and-press.md`, the shared highlight.

### Current versus hovered

The indicator marks only the hovered item; the current item's mark stays put (`color.one-current-item`). So the gliding indicator fades out on leave rather than coming to rest on the current item.

## Layout switches and shared elements

For an element that persists across a change of layout — a card becoming a detail view, a thumbnail becoming the open image — the element travels between its two places (`motion.identity-travels`): its position and size are measured at both ends, and the platform or library animates between them at `duration.overlay` on `ease.standard`. Its reduced path is in the substitution table (`domains/motion/guards.md`).

Measure the reading position while the outgoing layout is still on screen — the item nearest the viewport's centre — and open the incoming layout on it (`layout.view-choices-reset`).

→ On the web, with view transitions, shared layout ids and flip animations: `reference/web/motion/presence-and-travel.md`.

## Presence: open and close

An element entering fades in and travels a short way from the edge it's anchored to; leaving, it goes on the exit duration dial (`motion.exits-get-out-of-the-way`). **Scale from the edge the element is anchored to** — the trigger's side: a menu growing from its own middle seems to come from nowhere. The wrapper moves and a child carries any translucent material (`depth.translucency-keeps-contrast`). A modal's scrim leaves with its dialog, as the exit duration dial's note says. The reduced path is in the substitution table (`domains/motion/guards.md`).

→ On the web: `reference/web/motion/presence-and-travel.md`, presence.

## Fill means chosen

Where the type guide's icon state dial gives a glyph a filled twin when current, the filled state is a second layer over the outline, at the same coordinates, cross-fading in place, so the silhouette never moves. Its timing is the icon state change dial. Where the solid shape would swallow an interior line, knock the line out of the fill rather than deleting it, at the outline's stroke width. A solid chip chosen instead of a fill follows the same rule: one treatment, one meaning.

→ On the web, the cross-fade and the knockout mask: `reference/web/motion/hover-and-press.md`, fill means chosen.

## Hover intent

A hover-opened panel closes after the hover close grace dial's delay, not at once (`motion.hover-reaches-every-input`). Leaving either the trigger or the panel starts the timer; entering either cancels it. Where the dial takes a bridge instead, it is padding on the wrapper spanning the visual gap, so the pointer never leaves the hover region.

→ On the web: `reference/web/motion/hover-and-press.md`, hover intent.

## Press

The press feedback dial sets the form, a wide control's included. It lands as the press begins (`motion.never-waits`) and eases back out at `duration.state`.

→ On the web: `reference/web/motion/hover-and-press.md`, press.

## Live indicators

An indicator that reports a live state — level bars while recording, a stroke travelling round a card while something is generated — follows `motion.paused-means-still`. Bars driven by a real input level fall to rest on their own; a decorative loop has to be told. Its reduced path is in the substitution table (`domains/motion/guards.md`). How the indicator turns into its action on hover and focus, and what the paused state offers, belong to the agents pattern (`domains/patterns/agents-and-drafting.md`).

→ On the web: `reference/web/motion/hover-and-press.md`, live indicators.

## Theme cross-fade

The cross-fade runs only for the reader's own switch (`motion.duration-follows-area`): the whole page fades its colours together on `ease.colour` (`motion.one-curve-no-overshoot`) for `duration.theme`, and then the transition is taken away again, or every hover on the site runs at `duration.theme` and feels sluggish.

A system theme change suspends the everyday colour transitions for a frame, the same law's case for a theme with no switch to hook. A reader who chose a theme keeps it: the system setting doesn't override an explicit choice. The reduced path is in the substitution table (`domains/motion/guards.md`).

The theme mechanism and a flash-free first paint belong to the colour guide.

→ On the web: `reference/web/motion/presence-and-travel.md`, theme cross-fade.

## Sound, if the preset allows it

Sound is off wherever the user didn't choose to be there. Where it exists, it is synthesised rather than shipped as files where the platform allows — no request, no decode latency, so it lands with the input — and, non-negotiably:

- **It is armed by every activation gesture** — a press, a key, a touch — so keyboard users aren't left in silence. Hover and scrolling activate nothing.
- **Hover sounds play for a mouse only**, once per element: a touch tap also fires hover just before the press, and would play both.
- **Dense surfaces opt out of hover sound.** Above about three ticks a second it stops being feedback.
- **A visible, persisted mute**, checked when a sound plays rather than when input arrives, so it applies to input already in flight.
- **Two sounds is a texture; five is a soundtrack.** Press and, at most, hover.

→ On the web, with Web Audio: `reference/web/motion/sound.md`.
