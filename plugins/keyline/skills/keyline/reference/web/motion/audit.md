# Auditing motion on the web

The searches behind the motion guide's *Auditing existing code*. What each finding means is in the guide, law by law; this file is how to find it in a web codebase.

## Searching the source

```sh
rg -n "\d+ms|duration[-:]\s*\d|duration-\[" src                 # durations: tier, stray or unclassed exemption
rg -n "cubic-bezier|ease-in-out|ease:" src                         # curves: more than the preset's two or three
rg -n "linear\(" src                                               # spring approximations: replace with a real spring
rg -n "exit=|ease-in" src                                          # entrances on ease-in, exits on springs
rg -n "type: \"spring\"" src                                       # then check each has a per-property opacity override
rg -n "transition: all|transition-all" src
rg -n "transition[^;]*(width|height|top|left|margin|padding)" src  # layout properties animated
rg -n "useReducedMotion|prefers-reduced-motion|matchMedia" src     # against the list of animated components
rg -n "animation: none !important|motion-reduce:transition-none" src   # a global off switch
rg -n "scrollIntoView|scrollTo|\.animate\(" src                    # imperative motion with no branch
rg -n "opacity: 0|threshold:|classList.add" src                    # hidden until animated; thresholds above 0
rg -n "noscript|@media print" src                                  # their resets
rg -n "addEventListener\(\"scroll\"" src                           # without passive or rAF, or several per behaviour
rg -n "infinite|repeat: Infinity|setInterval" src                  # loops: progress (a shimmer included), live, waiting item, or ambient
rg -n "setTimeout" src                                             # timers never cleared on unmount
rg -n ":hover|hover:" src                                          # each one inside the (hover: hover) and (pointer: fine) gate
rg -n "hover:-?translate|:hover[^{]*\{[^}]*transform" src          # cards that lift where the preset says wash
rg -n "hover:font-|:hover[^{]*\{[^}]*(font-weight|border-width)" src   # hover that moves layout
```

## In the browser

- **Reduced motion:** DevTools → Rendering → Emulate `prefers-reduced-motion: reduce`, then walk every page for a menu with no sign it opened, or a section that never appears.
- **JavaScript off:** for content that never appears.
- **Hover on leave:** hover each interactive surface and move away; read `getComputedStyle(el).transitionProperty` on the resting element — the leave runs on the resting rule's list, and that is where an unnamed property snaps.
- **Layout shift on hover:** compare an element's and its next sibling's `getBoundingClientRect()` at rest and hovered; any difference fails `motion.hover-keeps-layout`.
