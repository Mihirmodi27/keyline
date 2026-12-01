# The shell's keys on the web

The code behind `patterns.reachable-without-a-pointer` and the shortcut map in `domains/patterns/shell.md`: one key handler, a stack of layers for Escape, and single keys that never fire while typing.

```ts
const layers: Array<() => void> = []; // push a close function on open, pop on close

window.addEventListener("keydown", (e) => {
  const t = e.target as HTMLElement;
  const typing = t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
  if (e.key === "Escape" && layers.length) { e.preventDefault(); layers.pop()!(); return; }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openPalette(); return; }
  if (typing || e.metaKey || e.ctrlKey || e.altKey) return; // single keys never fire while typing
  shortcuts[e.key]?.(e);
});
```

- **Escape closes the innermost layer only**: each dialog, sheet, menu or panel pushes its close function as it opens and removes it as it closes, so one press pops one.
- **Show each key where its action lives**: in the menu item beside its label, in the tooltip after the label ("Filter F"), and in the palette's row; with `aria-keyshortcuts` on the control.

## The breadcrumb

A `<nav aria-label="Breadcrumb">` holding an ordered list. Every crumb is an `<a>`; the current page's carries `aria-current="page"`, so assistive technology announces it as where the reader is while it still links. The separators are drawn in CSS or marked `aria-hidden`, never read out.
