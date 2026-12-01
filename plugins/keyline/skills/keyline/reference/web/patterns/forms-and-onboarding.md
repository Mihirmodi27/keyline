# Forms and sign-in on the web

The markup behind `domains/patterns/forms-and-onboarding.md`: the field's wiring, input that forgives, and a sign-in form password managers can fill.

## Field anatomy

```tsx
<div className="field">
  <label htmlFor={id}>{label}</label>
  <Control id={id} aria-invalid={!!error || undefined}
           aria-describedby={error || hint ? `${id}-note` : undefined} />
  {(error || hint) && (
    <p id={`${id}-note`} className={error ? "field-error" : "field-hint"}>
      {error ?? hint}
    </p>
  )}
</div>
```

- **One note, two states**: the hint and the error share one element, so the swap moves nothing; reserve its line height where the field has a hint.
- **`aria-invalid`** draws the danger edge (`color.status-hues-mean-status`) and is what assistive technology announces; `aria-describedby` reads the note after the label.
- **Validate on `blur` and on submit**, not on every `input`; clear the error on the next change.
- **A form-level failure** is one line above the primary button, with an icon and `role="alert"`; the fields keep their values.

## Input that forgives

Normalise on `blur` and on submit, and keep what was typed visible until then. `inputmode` and `autocomplete` do half the work: `inputmode="numeric"` for codes, `"email"` and `"tel"`, so the right keyboard arrives and the browser fills what it knows. A phone number is stored as E.164 (`+447700900123`), a date as an ISO date shown in the reader's locale with `Intl.DateTimeFormat`, an amount as an integer in minor units.

## Sign-in

- **Password managers** need `autocomplete="email"` (or `"username"`), `"current-password"` on sign-in and `"new-password"` on sign-up, and a real `<form>` that submits, not a click handler on a `div`.
- **Inputs at 16px on phones**, so the browser doesn't zoom into the field, are the type guide's; never stop zoom with `maximum-scale=1`.
- **The art panel** pins its theme with `data-theme` on the panel, its tokens re-resolving inside it (`reference/web/color/theming.md`); its motion, if any, is the motion guide's ambient class with a still frame under `prefers-reduced-motion`.
