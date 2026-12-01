# Filters and toolbars

The toolbar over a list is where the reader narrows what they see: search, filters, sort, and the switch between views. It is used many times a day, so it holds one of each, in one order, on every list, and it always says what it's currently doing to the list below.

Applies `patterns.one-role-one-style`, `patterns.input-is-forgiving`, `patterns.few-choices-up-front`, `patterns.reachable-without-a-pointer`, `layout.controls-in-a-row-match`, `layout.regions-respond-to-their-own-space`, `layout.every-affordance-has-a-way-back`, `layout.targets-fit-the-pointer`, `color.one-current-item`, `type.marks-match-their-text`.

## Chosen once

| Choose at init | Options |
|---|---|
| Selected segment | a raised segment on a recessed track · a brand tint, as the current item takes |

## Rules

### One toolbar per list

**Each list has one toolbar, in one order: search at the start, capped in width, then the filters as one group, then the clear and the result count, and the view switch at the end; filters used less often sit behind "More filters" on a second row.**

A page has one search, not one per panel. The same order on every list means the reader's hand goes to the same place on every page (`patterns.one-role-one-style`), and the row's controls match as `layout.controls-in-a-row-match` says. The count says how much is shown out of how much ("12 of 48"), so a narrowed list never reads as a short one.

### A view toggle is icons with tooltips

**A switch between views of one list is a small segmented group of icons, each with a tooltip naming the view, the current one marked, and the group drawn in the field choice's own fill or edge.**

A view toggle is one choice among two or three, learned once and used without reading; words on it take room the filters need. Each tooltip opens on focus and tap as well as hover (`layout.every-affordance-has-a-way-back`), and the current view is marked as `color.one-current-item` says. Beside a search field and filters, the toggle is a control in the row, and it shares their one fill (`layout.controls-in-a-row-match`) by taking the field's drawing: under a grey-well field, the group is a grey well with no border; under a bordered field, it has the field's edge and the field's ground. A toggle drawn as a third kind — a filled pill among wells, a border among borderless fields — is a part from another kit. Filters themselves are the filter controls dial.

### A filter shows its value

*Was patterns law 8, in part.*

**A filter shows its current value, not just its name, marks when it is active, and shows a count when it holds several values.**

"Status" says what could be filtered; "Status: Open, Blocked" says what is (`patterns.input-is-forgiving`). Under icon filters (the filter controls dial), the icon carries the active mark and the count, and its tooltip names the filter and its value.

### Active filters show as removable chips

**The filters in force show as removable chips under the toolbar, where they also explain an empty result.**

A list narrowed to nothing by filters the reader set yesterday looks broken unless the reason is in view. The empty state then names the filters and offers to clear them (`domains/patterns/states-and-notifications.md`).

### On touch, filters open as a sheet

**On a touch screen, the filters open as one labelled sheet rather than a row of small controls.**

A row of compact filter controls built for a pointer is a row of targets too small and too close for a finger (`layout.targets-fit-the-pointer`).

### Clearing a search restores what was open

**Clearing a search puts the list back as it was before the search: the groups that were open, the scroll position, the selection.**

A search that opens every matching group is a temporary view; ending it shouldn't leave the reader with a list rearranged by a query they've already forgotten.

## Checklist

- [ ] One toolbar per list: search, filters, clear and count, then the view switch; one search per page.
- [ ] The view toggle is icons with tooltips that open on focus and tap, drawn in the chosen field's fill or edge.
- [ ] Each filter shows its value, its active state and a count.
- [ ] Active filters show as removable chips under the bar.
- [ ] On touch, filters open as a labelled sheet.
- [ ] Clearing a search restores what was open.
