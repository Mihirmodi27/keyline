# Performance

Why scroll work and animated properties are shaped the way `motion.scroll-work-once-a-frame` and `motion.animate-without-reflow` ask. Every section's code for the web is in `reference/web/motion/performance.md`, under the same heading.

## The one scroll shape

Every scroll-driven behaviour has one structure: a listener that never blocks scrolling, a flag that collapses a burst of events into one measurement per drawn frame, one listener per behaviour, torn down when its component goes, and a first measurement on setup, so a page loaded already scrolled is right at once. A resize invalidates the same measurements, so it goes through the same flag.

- **Never block the scroll.** A handler the platform must wait on before scrolling is the commonest cause of scroll jank.
- **One measurement per painted frame, and no time-based throttle** (`motion.scroll-work-once-a-frame` says why). A high-resolution trackpad fires many events per frame, so the flag does real work.

A purely visual effect can be driven by the scroll position itself, off the main thread with no listener, where the platform supports it — with a static fallback where it doesn't, and only when the reader hasn't asked for reduced motion.

## Hysteresis

The jitter a dead zone absorbs (`motion.scroll-work-once-a-frame`) is trackpad noise, a rubber-band bounce and your own layout change; a few pixels of intent each way is enough. The ends are checked before the direction: within a short distance of the top, or at the bottom, it is always expanded. Measuring "at the bottom" allows a pixel or two of rounding on fractional pixel densities.

## Scroll spies

Tracking the section being read, for a contents rail:

- **A reading line, not visibility.** Several sections are visible at once, and the question is *which heading did I last pass?*: walk the headings in document order and stop at the first below a line a little way down the viewport.
- **The bottom clamp.** A short final section never crosses the line before the page ends, so the rail would mark the one before it; at the bottom, the last section is current.
- **The scroll offset of a jump matches the line**, a little smaller. A contents link that scrolls its heading to the very top puts it above the line, and the rail highlights the previous section.
- **Update the address without navigating**, or the app's own scroll handling runs and cuts the smooth scroll short.

## What to animate

What lays out on every frame (`motion.animate-without-reflow`) includes margins and padding, not only size and position in the flow.

**The justified exception** the law names is the shared highlight (`domains/motion/patterns.md`): its size change reflows nothing.

**Animating to its natural size** — a disclosure opening to however tall its content is — can be done without measuring on platforms that interpolate a track or a keyword size; otherwise measure once and animate to the number. The content stays in the document either way (`layout.collapsed-content-stays`).

**Promote a layer only while it animates**, and release it after; left on everything, it pins memory for layers that never move.

## Escalating to the GPU

Some shared-element trips can't be done in the interface's own drawing: the ends differ in aspect ratio, so one image distorts all the way, or the view is too large to re-lay-out per frame. Then draw one element on a separate surface above the view and animate four numbers — a rectangle.

- **The drawn element has no semantics of its own**; its labels live elsewhere (one element, never the view: `motion.animate-without-reflow`).
- **Setup fails quietly, into the ordinary element.** An exception during setup takes the view down instead of falling back. Check for the thing that proves setup completed, rather than trusting the constructor.
- **The ordinary element serves more than reduced motion:** a client with no GPU drawing, and a context lost later.
- **Filter the texture at every scale**, or a large image drawn small shimmers as it moves by fractions of a pixel.
- **Soften the last pixel of the edge**, or a rectangle on fractional pixels crawls column by column.
- **Don't destroy the context by force on teardown** where the framework may reuse the surface; a force-lost context silently poisons it.

## Keeping the motion code small

Load only the animation features in use, and only where they're used: one library's full build on every page costs more than the motion it runs. On the web, per library: `reference/web/motion/tokens.md`.
