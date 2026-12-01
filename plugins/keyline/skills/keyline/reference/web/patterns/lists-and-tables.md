# Lists and boards on the web

The code behind `domains/patterns/lists-and-tables.md` and `patterns.nothing-shown-done-early`: a view remembered per page, and a move that rolls back.

## Remembering the view

Per page, keyed by the page, never one global key; a pinned page reads its default and writes nothing.

```ts
const key = (page: string) => `view:${page}`;

export function useRememberedView<T extends string>(page: string, fallback: T, opts?: { pinned?: boolean }) {
  const [view, setView] = useState<T>(() => {
    if (opts?.pinned) return fallback;            // the default is the point
    try { return (localStorage.getItem(key(page)) as T) ?? fallback; } catch { return fallback; }
  });
  const choose = (next: T) => {
    setView(next);
    if (!opts?.pinned) try { localStorage.setItem(key(page), next); } catch {}
  };
  return [view, choose] as const;
}
```

## Optimistic moves with rollback

```ts
let seq = 0;

async function moveCard(id: string, to: { column: string; index: number }) {
  const mine = ++seq;
  const before = board.positionOf(id);
  board.move(id, to);                                  // now
  try {
    await api.move(id, to);
  } catch (err) {
    if (mine !== seq && board.positionOf(id) !== to) return; // a later move owns this card
    board.move(id, before);                            // visibly put it back
    toast.error("Couldn't move task", { action: { label: "Retry", onClick: () => moveCard(id, to) } });
  }
}
```

- **The rollback travels** with the same motion as the move (`motion.identity-travels`), so the reader sees the card go back.
- **Keep sequence**: if two moves race, only the newest one's failure rolls back.
- **Don't disable the board while saving.** Saving is background work.

## Numeric columns

Right-align with `text-align: end` and tabular figures (`reference/web/type/text.md`). A sign that must sit in the cell is padded with a figure space (U+2007), one tabular digit wide; negatives take the minus sign U+2212, not a hyphen.
