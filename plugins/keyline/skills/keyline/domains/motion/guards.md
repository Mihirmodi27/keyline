# Guards

Reduced motion, content that starts hidden, and set pieces: where motion can take something away. Each section's fallbacks must all exist, because each covers a different reader. On the web, the code for all three is in `reference/web/motion/guards.md`.

## Reduced motion: substitute, don't subtract

For every animation, ask what it communicates, then find the cheapest thing that still communicates it (`motion.reduced-motion-substitutes`).

| Original | Reduced path | Why |
|---|---|---|
| Spring slide, re-targeting highlight | Flat tween at `duration.state` | The move is the message; the physics is decoration |
| Shared-element travel between layouts | A plain cross-fade, or instant | The travel crosses the view; the cross-fade still shows which thing became which |
| Scale, squash or slide entrance | Plain fade at the same tier | Presence still shown; nothing travels |
| Blur cross-fade | Cross-fade with no blur at either end | Blur is the trigger; the fade isn't |
| Reveal-on-scroll | Off; content in its final visible state | The animation is the whole effect |
| Page transition, ambient loop | Off | Ditto |
| Live-state loop (level bars, a travelling stroke) | Held still on a representative frame | Shape and colour already say "live"; the movement only restates it |
| Finite loop on the item waiting on the reader | A static halo | The halo still says "this one is yours"; only the pulse goes |
| Skeleton shimmer | A still skeleton, or a slow opacity pulse | The skeleton's shape already says what's coming; the sweep is travel across the region |
| Hover lift, where the card hover dial is set to lift | No hover variant at all | The motion is the whole interaction; static is correct |
| Theme cross-fade | Instant | Whole-viewport interpolation |
| Programmatic smooth scroll | An instant jump | Whole-viewport motion is among the strongest triggers |
| Icon fill cross-fade | Instant swap | The state is the message |
| Press scale at `duration.instant` | Keep it | Small, short, below any threshold of concern |
| Close tween (`ease.exit`) | Keep it | Already flat and short |
| Set piece | Never plays | A flourish by definition; don't substitute a quieter one |

Where the travel is a token, branch the token and keep the fade: a reduced-motion setting turns the travel to zero and the element still fades in. A reveal under reduced motion resolves to its *final* state, not its initial one.

Of the library-wide settings `motion.reduced-motion-substitutes` calls a floor, one that drops transforms and keeps opacity is a reasonable one; one that drops everything is the regression this section prevents. Motion started from code, a timeline included, takes the setting passed in as the law says, and listens for it changing if the component lives long.

### Testing

macOS: Accessibility → Display → Reduce motion. iOS: Accessibility → Motion. Windows: Accessibility → Visual effects → Animation effects. Android: Accessibility → Remove animations. Walk the whole interface with it on, looking not for jank but for a menu that appears with no sign it opened, or a section that never appears.

Related preferences take the same shape elsewhere: reduced transparency (translucent surfaces become opaque) in the depth guide, increased contrast in the colour guide.

## Content that starts hidden

A reveal every reader sees resolves to visible for each reader its trigger can miss (`motion.never-owns-visibility`). Each guard saves a reader who would otherwise see nothing:

| Guard | The reader it saves |
|---|---|
| A trigger that fires at the element's first edge, with a margin, not at a fraction of its area | Anyone reading an element taller than the viewport. A fraction of the element's *own* area can be unreachable: an element can never show more than viewport ÷ its height, so a tenth is unreachable for anything over ten screens tall — a long article, exactly. An edge with a margin works at any height |
| The revealed state marked where the framework doesn't write | Anyone whose element re-renders. A framework rewrites what it renders from its own value, dropping state added from outside; what it doesn't render, it leaves alone |
| A fallback where the trigger mechanism is missing | Old or stripped-down clients |
| A reset when no script runs | Readers with scripts off, and crawlers; a feature check can't catch "the script never ran" |
| A print rule | Anyone printing; scroll-triggered content prints blank without it |
| Re-arming on client navigation | Anyone arriving on a second page client-side |
| A reduced-motion rule | Readers who asked for less motion |

The re-render failure hides well: a style applied during a hover can outrank the reveal's opacity, so the page breaks only when the pointer *leaves*. Test the state after the interaction, not during it.

**Anything that hides content pending a script needs a reset for when no script runs**, whether a reveal, a hydration state or a skeleton.

## Set pieces

Decide before the first pixel (`motion.set-pieces-play-once`), in the order: reduced motion first (it beats any replay override), then a deep link (someone asking for that section), then whether it has been seen this session, or ever, per the set piece replay choice. Where storage can't be read, the set piece doesn't play.

The component only *ends* it. "Seen" is recorded on completion, as the law says, because a write on start lands in the same render as the play. Write "seen" under reduced motion too, so the reader's next visit doesn't surprise them.

**Branch client-only flags on the transition, never on a rendered style.** "Has this played?" is unknown on the server for everyone and true on the client for most: a style branched on it paints differently on each, while a branched transition paints the same and differs only in how long the change takes.

**The skip link is the first focusable element**, so the first Tab reaches one of the inputs that end it (`motion.set-pieces-play-once`).

→ On the web, the inline gate, the hydration-safe variant and ending a filling animation: `reference/web/motion/guards.md`.
