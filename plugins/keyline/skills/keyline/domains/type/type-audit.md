# Type audit

The type guide's *Auditing existing code* and the detector find values in source. This file checks what renders, and adds the type steps to the one sweep, `system/iteration.md`'s, so no instance is left on the old value. The scripts for a web page: `reference/web/type/audit.md`.

## Why source isn't enough

The same class renders differently through inheritance, a component's own default and a variant prop, and a merge utility can drop a class without a trace. A raw size doesn't say which role it was meant to be, so a search can count it but not judge it. Partial updates — the list rows on the new weight, the board cards still on the old — are the commonest type bug, and only the rendered page shows them.

## The rendered inventory

Every route has to be reachable: where pages need a backend, run the real app on mock data. Then, per route, list every distinct text style — size, leading, weight, tracking, case — with how often it appears and a sample of its text, and read it against the `## Type` table:

- **A style with no row** is a stray or an unnamed role; say which.
- **A style used once or twice** is usually a component that missed the last change.
- **Two styles for one element across routes** — a header title set one way here and a step heavier there — breaks `type.one-ladder-everywhere`, by path.
- **A role row in two weights in one set** — some card titles lifted, some not — is a partial update.

## Marks beside text

Measure every icon's drawn height against the text beside it; outside the icon beside text dial's range is a finding (`type.marks-match-their-text`). Do the same for count pills, badges and status glyphs against their label's line. Then compare stroke widths across siblings in one strip (`type.one-ladder-everywhere`).

## Cut text

Find every place text is cut short — wrapped and clamped, faded or ellipsed — and open each by pointer, by keyboard focus and by tap (`type.cut-text-reads-in-full`). A cut that opens only under the pointer is a finding.

## Migrating raw sizes to roles

Migrate by what the element is doing, not by its current value: two elements at one raw size may be two roles — a nav row is `type.ui` and should have been 13, a description is `type.body`. Every instance moved to a role token is one less to find next time; a sweep that leaves raw values behind has to be repeated by hand. A table of the usual web classes and the roles they become: `reference/web/type/audit.md`.

## Type steps in the sweep

The sweep is `system/iteration.md`'s. For a type role, two steps of its own:

- **Search for the old value** in the role's raw forms — a utility class, a literal size, a weight number — and decide each hit; raw sizes are where a partial update hides.
- **Check the generated strings** for case while you're there: field names, column headers, tool labels, dialog titles and toasts that arrive in Title Case from a schema or a config. Their case is the copy pattern's.
  `rg -n "(label|title|header|name):\s*['\"][A-Z][a-z]+ [A-Z][a-z]+" src`
