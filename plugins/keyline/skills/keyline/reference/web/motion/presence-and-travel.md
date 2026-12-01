# Presence, travel and theme on the web

The code behind opening and closing (`motion.exits-get-out-of-the-way`), shared elements and layout switches (`motion.identity-travels`), and the theme cross-fade (`motion.duration-follows-area`). The platform-neutral patterns are in `domains/motion/patterns.md`, under the same headings.

## Presence: open and close

A menu on a spring entrance, with Motion; `AnimatePresence` keeps the element mounted for its exit, which runs as a flat tween:

```tsx
<AnimatePresence>
  {open && (
    <m.div
      style={{ transformOrigin: "top left" }}                         /* the edge it's anchored to */
      initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -4 }}
      animate={{ opacity: 1, scale: 1, y: 0,
                 transition: reduce ? { duration: <duration.state> } : { ...<spring.soft>, opacity: { duration: <duration.micro> } } }}
      exit={{ opacity: 0, ...(reduce ? {} : { scale: 0.98, y: -2 }), transition: { duration: <exit>, ease: <ease.exit> } }}
    />
  )}
</AnimatePresence>
```

Where the preset's entrance is a tween rather than a spring (`product`), CSS alone can carry a popover or dialog entering from `display: none`:

```css
.menu {
  transition: opacity <duration.popover> <ease.colour>, translate <duration.popover> <ease.standard>,
              display <duration.popover> allow-discrete, overlay <duration.popover> allow-discrete;
  opacity: 1; translate: 0 0;
}
@starting-style { .menu:popover-open { opacity: 0; translate: 0 calc(var(--motion-travel) * -1); } }
.menu:not(:popover-open) {
  opacity: 0; translate: 0 calc(var(--motion-travel) * -0.5);   /* the exit travels half as far */
  transition-duration: var(--motion-exit); transition-timing-function: <ease.exit>;
}
```

The wrapper scales; a child carries any `backdrop-filter` (the depth guide's wrapper and surface).

A modal's scrim exits beside its dialog on the same exit tween (the exit duration dial's note). Mark the close as it begins — an attribute set in the close handler, not in the exit's completion callback — and stop the scrim taking input from then, so a click during the fade reaches the page:

```css
.scrim[data-closing] { opacity: 0; pointer-events: none; transition: opacity <exit> <ease.exit>; }
```

## Layout switches and page-level shared elements

```css
/* CSS View Transitions — same-document via document.startViewTransition(update),
   cross-document via @view-transition { navigation: auto; } */
.card-image { view-transition-name: var(--vt-name); }  /* unique per element, e.g. set inline per card */
::view-transition-group(*) { animation-duration: <duration.overlay>; animation-timing-function: <ease.standard>; }
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none; }
}
```

- **Motion:** give both ends the same `layoutId`; the library measures and travels between them, on a spring that re-targets if the layout changes again mid-flight.
- **GSAP:** `const state = Flip.getState(els); /* change the DOM */ Flip.from(state, { duration, ease });`

Whichever tool, the reading position (`domains/motion/patterns.md`, layout switches) is measured while the outgoing layout is still rendered, and the incoming layout is scrolled to it before the first frame shows. Ends of different aspect (`motion.identity-travels`) are two elements, each with its own `aspect-ratio`.

## The page transition

Where the page transition dial says fade, it is a cross-document view transition on the root with only `::view-transition-old(root)` and `::view-transition-new(root)` fading, or the framework's route fade with `pointer-events` never disabled, so the page is usable from its first frame (`motion.never-waits`).

## Theme cross-fade

Apply it only for the reader's toggle (`domains/motion/patterns.md`, theme cross-fade):

```ts
root.classList.add("theme-transition");
applyTheme(choice);
setTimeout(() => root.classList.remove("theme-transition"), THEME_MS + 40);
```

```css
@media (prefers-reduced-motion: no-preference) {
  :root.theme-transition, :root.theme-transition *, :root.theme-transition *::before, :root.theme-transition *::after {
    transition: background-color <duration.theme> <ease.colour>, color <duration.theme> <ease.colour>,
                border-color <duration.theme> <ease.colour>, fill <duration.theme> <ease.colour>,
                stroke <duration.theme> <ease.colour> !important;
  }
}
```

The `!important` beats each component's own transition for that window; removing the class stops it poisoning everything after. Pseudo-elements are listed because `*` doesn't match them, and decoration built with them would snap. The whole rule sits inside `prefers-reduced-motion: no-preference`, so it's opt-in.

For a theme that follows the OS, keep the page background out of everyday colour transitions (`motion.duration-follows-area`), and suspend them on an OS change: listen for the query's `change` and hold a class for one frame.

```ts
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
  if (readChoice() !== "system") return;   // the reader chose a theme: the OS doesn't override it
  root.classList.add("theme-instant");     /* :root.theme-instant * { transition: none !important; } */
  applyTheme(e.matches ? "dark" : "light");
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-instant")));
});
```

The theme mechanism and a flash-free first paint belong to the colour guide.
