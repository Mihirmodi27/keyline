# Layers on the web

The CSS behind `layout.layers-order-by-permanence`: the ladder as `z-index` tokens, the catcher pair, portals and the stacking-context traps. The rungs and what each holds are in the guide; the values are its layer ladder dial; the method is `domains/layout/radius-lines-and-layers.md`.

```css
:root {
  --z-below: -10; --z-raised: 10; --z-popover: 20; --z-dismiss: 40;
  --z-nav: 50; --z-overlay: 60; --z-toast: 70; --z-skip-link: 100;
}
```

Every `z-index` reads one of these; a literal `z-index: 9999` is the bug.

## The catcher pair

```html
<!-- Catcher above the page, below the menu it dismisses. -->
<div class="catcher" style="position: fixed; inset: 0; z-index: var(--z-dismiss)" aria-hidden="true"></div>
<div class="menu" style="position: relative; z-index: var(--z-nav)">…</div>
```

A content popover on `z.popover` renders its own catcher immediately before it in the same portal, and the two stack by document order.

## Portals

What renders at the root (`layout.layers-order-by-permanence`) goes into one root-level portal, where a stacked modal stacks by document order.

## Stacking-context traps

**Negative z needs an isolated parent.** At `z-index: -10` alone, a highlight meant to slide behind a row of items but in front of their container's background drops behind the container too; `isolation: isolate` on the container scopes it.

**A lift on hover needs one on focus** (`domains/layout/radius-lines-and-layers.md`): the same `z-index` on `:focus-within`.

**A full-width strip passes clicks through.** A fixed bar spanning the viewport for centring takes `pointer-events: none`, its content `pointer-events: auto`, or the invisible strip swallows every click along the bottom of the page.

**Containing blocks.** A `transform`, `filter`, `backdrop-filter`, `perspective`, `contain: paint` or `will-change: transform` on an ancestor makes it the containing block for `position: fixed` descendants: a full-screen overlay renders the size of its parent strip, or a fixed header scrolls away. Check every ancestor for those properties before changing a `z-index`.
