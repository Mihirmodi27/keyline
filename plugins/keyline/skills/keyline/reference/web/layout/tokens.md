# Layout tokens on the web

The layout dials as CSS, Tailwind or JS-theme tokens. The laws are in `domains/layout/guide.md`.

## Worked example: *Manifest*

A fictional freight-tracking app — `product`, docs area `editorial`, Inter at 14px in the app and 16px in the docs:

```css
:root {
  --measure-reading: 34rem;       /* 544px ≈ 65 characters of Inter at 16px — docs and all help text */
  --measure-app: 100%;            /* content fills its panel, left-aligned */
  --shell-nav: 240px;
  --shell-inspector: 360px;
  --gutter: 16px;                 /* the smallest width; 24px from tablet up */
  --measure-form: 45rem;          /* 720px — forms and settings in the panel */

  --space-tight: 6px;
  --space-group: 16px;
  --space-section: 32px;
  --space-heading-above: 24px;    /* 3:1 */
  --space-heading-below: 8px;
  --row-hang: 12px;
  --control-height-dense: 32px;   /* toolbars and table rows */
  --control-height: 36px;         /* forms and page actions */

  --radius-container: 16px;       /* panel, 4px padding … */
  --radius-card: 12px;            /* … holds 12px rows */
  --radius-control: 8px;          /* button, 2px inset … */
  --radius-small: 6px;            /* … holds a 6px badge */
  --radius-pill: 9999px;

  --hairline-chrome: 0.5px;       /* a border: one device pixel on 2×, 1px on 1×; divider uses border.divider */
  --hairline-object: 0.5px;       /* table frames match their row rules */
  --rule-emphasis: 2px;

  --z-below: -10; --z-raised: 10; --z-popover: 20; --z-dismiss: 40;
  --z-nav: 50; --z-overlay: 60; --z-toast: 70; --z-skip-link: 100;
}
```

The same values land as `--spacing-*`, `--radius-*` and `--container-*` variables in a Tailwind v4 `@theme` block, under `theme.extend.spacing`, `borderRadius`, `maxWidth` and `zIndex` in a Tailwind config, or as `space`, `radii`, `sizes` and `zIndices` keys in a JS theme object — whichever the project already uses, under its own names.
