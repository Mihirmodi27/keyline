# Sections on the web

The CSS behind the divider table in `layout.sections-show-their-boundaries`. How each divider is chosen and built is `domains/layout/measure-and-rhythm.md`, **Section rhythm**.

## Peer sections of a working page

The negative margin lets the line reach the panel's edges while the content keeps its gutter:

```css
.section { margin-inline: calc(var(--gutter) * -1); padding: var(--space-section) var(--gutter); }
.section:not(:last-child) { border-bottom: var(--hairline-chrome) solid var(--border-divider); }
```

## A change of subject in a reading column

The asymmetric rule of `layout.space-groups`:

```css
.major-section {
  margin-top: var(--space-section);                  /* e.g. 64px */
  padding-top: calc(var(--space-section) * 0.625);   /* e.g. 40px */
  border-top: var(--hairline-object) solid var(--border-divider);
}
.major-section:first-child { border-top: 0; padding-top: 0; }
```

## A settings group

The divider table's panel row, built as `domains/layout/measure-and-rhythm.md` says; its shadow is the depth dial "section panel framing":

```css
.settings-group { border: var(--hairline-object) solid var(--border-default); border-radius: var(--radius-card); padding: var(--space-group); }
.settings-group + .settings-group { margin-top: var(--space-group); }
.settings-group > .row + .row { border-top: var(--hairline-object) solid var(--border-divider); }
```

## Placing dividers on whichever sections are present

Filter first, then place (`layout.deliberate-at-every-count`):

```ts
const shown = sections.filter((s) => hasContent[s]);   // then place rules between `shown`
```

Put the boundary kind in the layout code beside the sections, never in a prop or a setting.
