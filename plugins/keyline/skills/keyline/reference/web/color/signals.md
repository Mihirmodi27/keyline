# Focus and state signals on the web

The markup and CSS behind `color.focus-is-findable`, `color.state-not-colour-alone`, `color.one-current-item`, `color.status-hues-mean-status` and `color.disabled-means-unavailable`. The laws are in `domains/color/guide.md`; the carrier for each signal in `domains/color/status-and-exceptions.md`.

## The focus ring

```css
:focus-visible {
  outline: 2px solid var(--focus);
  outline-offset: 2px;
}
a:focus-visible { outline-offset: 3px; } /* ragged inline edges need more room */
```

`:focus-visible`, never `:focus`, so a click leaves no ring (a skip link is the law's exception). `outline-offset` is the law's gap of page colour. `outline`, not `box-shadow`, because forced-colours mode removes shadows and keeps outlines. `outline: none` needs a replacement (`color.focus-is-findable`). A dark band re-declares `--focus`: `reference/web/color/theming.md`, Theme islands.

## Announcing state

| Signal | On the web |
|---|---|
| A field in error | `aria-invalid="true"` on the input, the message linked with `aria-describedby` |
| A toast or banner | `role="status"`, or `role="alert"` when it interrupts |
| The current item | `aria-current="page"` (or `"step"`, `"date"`, `"location"`) |
| A selected row or option | `aria-selected="true"`, or a checked checkbox |
| A disabled control | `disabled` on a native control, or `aria-disabled="true"` where it must stay focusable to explain why; no hover style, `cursor: default`, and the label in `var(--text-disabled)`, never `opacity` |
| A pressed toggle | `aria-pressed` |

A field in error (`color.status-hues-mean-status`):

```html
<label for="dob">Date of birth</label>
<input id="dob" aria-invalid="true" aria-describedby="dob-error" />
<p id="dob-error" class="field-error">
  <svg aria-hidden="true"><!-- a cross, not a dot --></svg>
  Enter a date in the past.
</p>
```

```css
input[aria-invalid="true"] { border-color: var(--status-danger-fg); }
.field-error { color: var(--status-danger-fg); }  /* the message and its glyph */
```

An empty value is text, not a disabled control: `<span class="empty">None</span>` in the text tier it would have had, never `<input disabled value="None">`.

## Forced colours

Under `forced-colors: active` backgrounds and `box-shadow` are replaced or dropped, and with them any state carried only by a tint (`domains/color/theming-mechanics.md`): the carrier beside it, and `aria-current`, are what survive. An edgeless surface's forced-colours edge is the depth guide's (`reference/web/depth/fallbacks-and-performance.md`). Test with Chrome's rendering emulation (`forced-colors: active`).
