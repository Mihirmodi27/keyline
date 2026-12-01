# Auditing layout on the web

The searches behind the layout guide's *Auditing existing code*. What to look for, law by law, is in the guide; this file is how to find it in a web codebase.

```sh
node <keyline>/scripts/scan.mjs . --ignore <prose and example dirs>
rg -o "max-w-\S+|max-width:\s*[^;]+" src | sort | uniq -c | sort -rn          # measures by route
rg -o "\b(m|p)[trblxy]?-\[[^\]]+\]|margin[^:]*:\s*\d+px|padding[^:]*:\s*\d+px" src | sort | uniq -c | sort -rn   # one-off spacing
rg -n "border rounded|rounded-\S+ border|border-\S+ rounded|<Card\b" src        # boxes per screen
rg -o "rounded(-\S+)?|border-radius:\s*[^;]+" src | sort | uniq -c              # radii, and square beside round
rg -o "border(-[trblxy])?(-\d+|-\[[^\]]+\])?|border(-\w+)?-width:\s*[^;]+" src | sort | uniq -c   # line weights
rg -n "h-\[0\.5px\]|w-\[0\.5px\]|height:\s*0\.5px|<hr" src                      # half-pixel boxes, unreset <hr>
rg -n "z-\[?\d+|z-index:\s*-?\d+" src                                            # every layer literal
rg -n "position:\s*(sticky|fixed)|sticky|fixed" src                             # rails and fixed chrome
rg -n "100vh|h-screen" src                                                       # vh where dvh belongs
rg -n "onMouseEnter|:hover|any-hover|hover:" src                                 # hover with no touch path
rg -n "@media\s*\((min|max)-width" src                                           # window queries inside a panel
rg -n "localStorage|sessionStorage" src | rg -i "view|layout|mode|grid|list"     # persisted view toggles
rg -n "No .* yet|nothing here" src                                               # empty owner-curated collections
rg -n "\{open\s*&&|\{isOpen\s*&&|v-if=\"open" src                                # disclosures that unmount
rg -nP "<nav(?![^>]*aria-label)|id=\"main\"|scroll-margin" src                   # landmarks and jumps
rg -n "size-(3|4)\b|w-4 h-4|h-6 w-6" src | rg -i "button"                         # small icon buttons
```

In a browser, resize from 320px to 2560px watching the rail gap and the panel with the sidebar open and closed; tab through collapsed disclosures; run find-in-page on a closed one; squint at a blurred screenshot of each screen.
