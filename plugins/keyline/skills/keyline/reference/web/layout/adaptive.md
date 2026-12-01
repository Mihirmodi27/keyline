# Adaptive layouts on the web

The code behind `layout.fork-on-interaction-not-arrangement`, `layout.regions-respond-to-their-own-space`, `layout.every-affordance-has-a-way-back`, `layout.view-choices-reset`, `layout.deliberate-at-every-count` and `layout.collapsed-content-stays`. The method — the fork test, the touch audit, whether a view persists — is `domains/layout/forks-gating-and-disclosures.md`.

## Forks: share the rows, fork the container

```tsx
function Rows({ nodes, active, onJump }) { /* shared: one row per node */ }

export function ContentsRail(props)    { return <nav aria-label="On this page"><ul><Rows {...props} /></ul></nav>; }
export function ContentsCompact(props) { return <details><summary>On this page</summary><ul><Rows {...props} /></ul></details>; }
```

Both render and CSS shows one, so both stay in the served HTML and the swap costs nothing at runtime.

## Capability queries

| Query | Means |
|---|---|
| `(hover: hover)` | The primary input can hover |
| `(pointer: fine)` | The primary input is precise — mouse, trackpad, stylus |
| `(pointer: coarse)` | The primary input is a finger |
| `(any-hover: hover)` | *Some* input can hover — too permissive for a touchscreen laptop used by finger |

Hover styles themselves are gated by the motion guide's rule (`motion.hover-reaches-every-input`). What this file owns is hiding (`layout.every-affordance-has-a-way-back`): without a precise hovering pointer the effect attaches no listener:

```ts
useEffect(() => {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  // attach the collapse-on-scroll listener
}, []);
```

## Container queries inside a shell

```css
.panel  { container: panel / inline-size; }
.split  { display: grid; grid-template-columns: 1fr; }
@container panel (min-width: 720px) {
  .split { grid-template-columns: clamp(240px, 32cqi, 360px) 1fr; }   /* the list gives way first */
}

.detail { container: detail / inline-size; padding-inline: var(--gutter); }
@container detail (min-width: 560px) { .detail { padding-inline: calc(var(--gutter) * 2); } }
@container detail (max-width: 480px) { .detail-actions .label { display: none; } }  /* icons keep their tooltips */
```

## A view toggle's state

State in a module both sides read, since the toggle and the view are siblings and neither owns the value:

```ts
type View = "grid" | "focus";
let current: View = "grid";
const listeners = new Set<(v: View) => void>();

export const getView = () => current;
export function setView(v: View) { current = v; listeners.forEach((fn) => fn(v)); }
export function onView(fn: (v: View) => void) { listeners.add(fn); return () => listeners.delete(fn); }
```

On a server-rendered page, read it after mount, not during render: the server always renders the default, and a client holding another value would paint something the markup disagrees with.

## Carrying the position across

```ts
function nearestToCentre(items: Element[]) {
  const mid = innerHeight / 2;
  return items.reduce((best, el) => {
    const r = el.getBoundingClientRect();
    const d = Math.abs(r.top + r.height / 2 - mid);
    return d < best.d ? { el, d } : best;
  }, { el: items[0], d: Infinity }).el;
}
```

Find it before the outgoing view unmounts. Tiles take `aspect-ratio: w / h` from their content.

## Gating owner-curated collections

```ts
export const has = { writing: posts.length > 0, talks: talks.length > 0 };
export const routeEnabled: Record<string, boolean> = { "/writing": has.writing, "/talks": has.talks };

const pages = [has.writing && { to: "/writing", label: "Writing" }, has.talks && { to: "/talks", label: "Talks" }].filter(Boolean);
```

On a file-based router (`domains/layout/forks-gating-and-disclosures.md`, Content gating), never to a 404:

```tsx
export default function Page() { if (!has.writing) redirect("/"); return <Writing />; }
```

## Grids at every count

```ts
const COLS  = ["", "grid-cols-1", "grid-cols-2", "grid-cols-3"];
const WIDTH = ["", "max-w-[200px]", "max-w-[420px]", ""];
```

Where the styling system scans source for class names, write literal strings; an interpolated `grid-cols-${n}` never reaches the stylesheet.

## Disclosures

`<details>`/`<summary>` is the native disclosure: hide the default marker and drive a chevron from the parent's `open` attribute. The collapse without unmounting:

```html
<div class="panel" style="overflow: hidden; block-size: 0" inert aria-hidden="true">…</div>
```

Animate `block-size` to the content's height on open and remove `inert` and `aria-hidden` together. `inert` keeps collapsed content out of the tab order; `aria-hidden` alongside covers engines without it; `display: none` can't be animated, so it's no answer where the close is. A menu's wrapper stays mounted while its panel unmounts, so `aria-controls` always resolves.
