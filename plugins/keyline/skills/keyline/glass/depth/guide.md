# Glass and Depth

> **Glass preset.** This is the glass material running on [modimihir.com](https://modimihir.com), with its real values, meant to be copied whole. Read it beside `domains/depth/guide.md`, which holds the laws; this guide holds glass's values, recipes and decisions for them, and says where glass differs. Under any other preset, `domains/depth/guide.md` leads and this guide is only a worked example.

Glass is the preset built around translucency, so it spends `depth.translucency-is-earned`'s ceiling: the material in four places, all floating chrome — the nav dock, the settings drop-up, the mobile sheet and one decorative pocket. Everything else is opaque. The material is the five parts in `domains/depth/translucent-materials.md` plus continuous corners (`glass/layout/guide.md`, §4).

## 1. Three tiers

`depth.material-follows-the-backdrop`, at glass's values:

| Tier | Blur | Saturate | Tint | Backdrop | Used for |
|---|---|---|---|---|---|
| `folder-glass` | **8px** | 1.4 | gradient, 55%→34% | Content you *want* recognised | A frosted pocket, cards peeking behind |
| `glass-nav` | **20px** | 1.8 | 72% | Arbitrary page content | Fixed chrome that content scrolls under |
| `glass-panel` | **24px** | 1.8 | **97%** | Anything, including other glass | A floating menu that must stay legible |

The pocket's cards should stay recognisable: 8px softens rather than obscures, and 1.4 saturation keeps the pocket quieter than its contents. Paragraphs, photographs and image walls scroll under fixed chrome; 20px leaves less to compete with its icons. The panel, least in control of its backdrop, gets the most defensive 24px.

> **A finding from the reference implementation:** a fourth material, `glass-menu` (16px / 1.8 / 72%), for "a menu over a surface you already know", is dead CSS: every menu needed `glass-panel`'s defensive tint, because its wrapper animates or it opens over other glass. Copy three tiers (`domains/depth/translucent-materials.md`, Choosing the tier).

## 2. Saturation: 1.8 suppressing, 1.4 softening

`depth.material-follows-the-backdrop`:

```css
backdrop-filter: blur(20px) saturate(1.8);
```

**1.8 where you're suppressing the backdrop, 1.4 where you're only softening it.**

## 3. The 97% panel

`glass-panel` pairs a 24px blur with **97% opacity** because its menus' wrappers *scale open*, and a transform on an ancestor weakens `backdrop-filter` beneath it (`depth.translucency-keeps-contrast`): for the whole animation the tint does the work. Where you can, the animating wrapper and the glass surface are different elements: `DropMenu` scales and moves, the `glass-panel` inside it carries the blur and is never transformed (`glass/motion/assets/DropMenu.tsx`).

## 4. Glass over glass

`depth.one-blur-per-stack`, on the site: the settings box (`glass-panel`) opens right above the dock (`glass-nav`). At 72% the drop-up would look like the dock growing taller; at 97% it's a separate panel.

## 5. Edge and shadow

Edges are `border-[0.5px] border-gray-alpha-400` (`depth.edge-says-where-it-ends`; why: `glass/depth/depth-cues.md` §1).

### The shadow stack

`.dock-shadow`: four layers, one light (`depth.shadow-is-one-light`), 2–6% black in light and a different shadow in dark (`depth.tone-follows-level`); one class with its dark twin, not a token or a JS constant. → `glass/depth/assets/glass.css`; tiers, the pocket's edge, stacking: `glass/depth/depth-cues.md`

## 6. A gradient edge, without a wrapper or a mask

Gradient strokes (`domains/depth/translucent-materials.md`), on the one chromatic panel, whose edge runs deep navy to pale blue.

**The stops are in pixels** because the panel opens from a 46px bar to 250px (`domains/depth/translucent-materials.md`, gradient strokes).

The glow (`depth.agent-has-one-material`) lifts on hover **and stays lifted while open** (`.sv-panel:hover, .sv-panel[data-open="true"]`), so the colour reports the chevron's state. Transition at 220ms, off under `prefers-reduced-motion`.

A label's sheen runs once, over 700ms, as the panel opens. The class drops on `animationend`; under reduced motion, plain accent colour.

Code: `.sv-panel`, `.sv-sheen` in `glass/depth/assets/glass.css`; `--sv-glow` in `glass/color/assets/color-tokens.css`.

## 7. Text over glass

Glass's answers to `depth.translucency-keeps-contrast`, in order:

1. **Raise the tint until it's effectively opaque behind text.** Hence `glass-panel` at 97%, where contrast against the tint *is* computable.
2. **Only high-contrast text on glass:** icons at `quiet`→`gray-1000` (not `gray-600`, 2.38:1 on white) and 13–14px rows at `gray-900`/`gray-1000`. Nothing muted, nothing small.
3. **No reading copy on glass.** No paragraph on the site sits on a translucent surface.

→ The tint values and a worked composite: `glass/depth/blur-and-tint.md`

## 8. Fallbacks

`depth.material-has-an-opaque-path`, at glass's tokens, in `glass/depth/assets/glass.css`: reduced transparency swaps the tints to `gray-100` / `background-100` and drops the filter, after both theme blocks; `prefers-contrast: more` turns the edge `gray-1000`; an `@supports` guard over a `gray-100` baseline, which the site lacks. **Never hand-write `-webkit-backdrop-filter`**: Lightning CSS keeps only the last of a pair, and Firefox loses every blur (§9).

## 9. Performance

The translucency budget (the depth dial "Translucent surfaces on screen at once"), within glass's budget: three or four surfaces at most, each small — a dock a few hundred pixels wide, not a full-viewport overlay — and closed menus unmount.

→ What keeps it affordable, and the prefix bug: `glass/depth/performance-and-fallbacks.md`

## 10. Confirmations

A destructive confirmation takes `glass-panel` with the same hairline and shadow as every other floating panel (`depth.level-follows-behaviour`; `patterns.confirmation-states-the-loss`). The action carries the project's danger colour (`patterns.destructive-looks-alike`); Glass ships no red token. → The focus-return code: `glass/depth/depth-cues.md`

## Assets

- `glass/depth/assets/glass.css` — the three materials, all fallbacks, the missing `@supports` guard, `.dock-shadow`, the gradient-stroke panel. Pairs with `glass/color/assets/color-tokens.css` (tints, `--sv-*` stops).
- `glass/depth/assets/GlassPanel.tsx` — wrapper/surface split, hairline and stacking, as a component.

## Checklist

The domain checklist applies in full; these are glass's values for it.

- [ ] Three tiers only: `folder-glass` 8px / 1.4, `glass-nav` 20px / 1.8 / 72%, `glass-panel` 24px / 1.8 / 97%.
- [ ] Glass in the four places only: dock, settings drop-up, mobile sheet, pocket.
- [ ] Anything that animates or opens over glass is `glass-panel`.
- [ ] Edges `border-[0.5px] border-gray-alpha-400`; the pocket alone takes `border-white/60`.
- [ ] `.dock-shadow` as one class with its dark twin beside it.
- [ ] Gradient strokes stopped at `0px / 120px / 240px`; the glow holds while open; the sheen runs once.
- [ ] Icons at `quiet`→`gray-1000` and rows at `gray-900`/`gray-1000` on glass.
- [ ] Reduced transparency swaps the tints to `gray-100` / `background-100` and drops the filter, after both theme blocks.
- [ ] `prefers-contrast: more` turns the edge `gray-1000`.
- [ ] `@supports` guard with the `gray-100` baseline; source has only `backdrop-filter`.
- [ ] Destructive confirmations take `glass-panel`.
