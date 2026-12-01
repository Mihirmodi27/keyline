# Structure and targets on the web

The HTML and CSS behind `layout.structure-decided-with-layout` and `layout.targets-fit-the-pointer`.

## Landmarks, headings and jumps

- A skip link moved off-screen by transform (never `display: none`, which drops it from the tab order), on `z.skip-link`, targeting an `id="main"` on every template.
- Every `<nav>` labelled with `aria-label`.
- Heading levels follow structure: two headings at one size can be `h3` and `h4`.
- `scroll-margin-top` on every anchor target, matched to the scroll spy's reading line.
- `aria-current` on the active row, `aria-pressed` on toggles, `aria-expanded` and `aria-controls` on disclosure and menu triggers; decorative spans `aria-hidden`; in-page links as real anchors with the handler layered on top.

```css
.skip { position: absolute; inset-inline-start: 16px; top: 16px; z-index: var(--z-skip-link); transform: translateY(-200%); }
.skip:focus { transform: none; }
:where(h2, h3, h4)[id] { scroll-margin-top: var(--reading-line); }

@media print {
  nav, footer, .skip { display: none; }   /* scroll reveals forced visible: the motion guide */
}
```

`--reading-line` is the scroll spy's offset; if the two disagree, a jump lands a heading just above the line and the contents highlights the previous section.

## Hit areas round the drawing

```css
.icon-button { position: relative; }
.icon-button::before { content: ""; position: absolute; inset: -4px; }   /* 16px icon, 24px target */
@media (pointer: coarse) { .icon-button::before { inset: -14px; } }     /* 44px on touch */
```

The icon stays its drawn size; padding or the inset pseudo-element carries `target.min`.
