# Copy on the web

The code behind `domains/patterns/copy.md` and `patterns.labels-name-the-action`: labels generated from keys, capitals as a style, and strings ready to translate.

## Labels from keys

Labels assembled from keys need a converter with an exception list, or the first acronym breaks it:

```ts
const KEEP = new Set(["ID", "URL", "API", "CSV", "PDF", "AI", "SSO"]);

export function labelFromKey(key: string): string {
  const words = key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim()
    .split(/\s+/);
  return words
    .map((w, i) => {
      const upper = w.toUpperCase();
      if (KEEP.has(upper)) return upper;
      const lower = w.toLowerCase();
      return i === 0 ? lower[0].toUpperCase() + lower.slice(1) : lower;
    })
    .join(" ");
}
// dueDate → "Due date"; project_id → "Project ID"; AI_summary → "AI summary"
```

## Finding Title Case that slipped in

Generated strings — field names, column headers, tool labels, dialog titles and toasts from a schema or a config — are where Title Case hides:

```sh
rg -n "(label|title|header|name):\s*['\"][A-Z][a-z]+ [A-Z][a-z]+" src
```

Decide each hit: a proper noun stays ("New Mexico"), a label goes to sentence case.

## Capitals as a style

Where a label role is set in capitals (`patterns.labels-name-the-action`), the role sets it with `text-transform: uppercase` over sentence case in the source, so screen readers and copy-paste get the words, and the case can change in one place.

## Strings ready to translate

- **Whole sentences with placeholders**: `Delete "{name}"?`, never `"Delete " + name + "?"`.
- **Room to grow**: as the room for translation dial sets; a button that fits "Save" exactly breaks in German.
- **Dates, numbers and plurals** through `Intl.DateTimeFormat`, `Intl.NumberFormat` and `Intl.PluralRules`, never string arithmetic.
- **Images**: `alt` says what an image is for; a decorative image takes `alt=""`.
