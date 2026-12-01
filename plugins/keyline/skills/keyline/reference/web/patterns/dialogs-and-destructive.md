# Dialogs and destructive actions on the web

The component code behind `domains/patterns/dialogs-and-destructive.md`: the destructive menu, the type-to-confirm dialog and Undo instead of confirm. The rules, and why, are in that file; this is how they hold in a browser. Code is React with generic component names; swap in the project's own.

## Destructive items in a menu

```tsx
<Menu>
  <MenuItem onSelect={rename}>Rename</MenuItem>
  <MenuItem onSelect={duplicate}>Duplicate</MenuItem>
  <MenuItem onSelect={openMoveTo}>Move to…</MenuItem>
  <MenuSeparator />
  <MenuItem tone="danger" onSelect={() => openConfirm(row, triggerRef)}>Delete</MenuItem>
</Menu>
```

`tone="danger"` draws the destructive row the domain file describes, from the colour guide's status pairs (`domains/color/status-and-exceptions.md`). The danger zone's button is the same `tone` on the secondary button; the solid danger button is the confirmation's.

## The type-to-confirm dialog

One component, used for every large delete. It is the system's dialog with different contents, never a bespoke surface.

```tsx
export function ConfirmDestroy({ open, onOpenChange, title, consequence, word = "DELETE",
                                 action, pendingLabel, onConfirm, returnFocusTo }) {
  const [typed, setTyped] = useState("");
  const [state, setState] = useState<"idle" | "pending" | "error">("idle");
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const matches = typed.trim().toLowerCase() === word.toLowerCase();

  async function confirm(e: React.FormEvent) {
    e.preventDefault();
    if (!matches || state === "pending") return;
    setState("pending");
    try {
      await onConfirm();
      onOpenChange(false);
    } catch (err) {
      setState("error");
      setError(messageFor(err)); // words, not a code
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => state !== "pending" && onOpenChange(next)}
      initialFocus={inputRef}
      finalFocus={returnFocusTo}  /* the row or menu trigger that opened it */
    >
      <form onSubmit={confirm}>
        <DialogTitle>{title}</DialogTitle>
        <p>{consequence}</p>
        <label htmlFor="confirm-word">Type {word} to confirm</label>
        <input id="confirm-word" ref={inputRef} value={typed} autoComplete="off"
               onChange={(e) => setTyped(e.target.value)}
               aria-describedby={state === "error" ? "confirm-error" : undefined} />
        {state === "error" && <p id="confirm-error" role="alert">{error}</p>}
        <DialogFooter>
          <Button variant="ghost" type="button" onClick={() => onOpenChange(false)}
                  disabled={state === "pending"}>Cancel</Button>
          <Button tone="danger" type="submit" disabled={!matches || state === "pending"}>
            {state === "pending" ? pendingLabel : action}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
```

- **The input takes focus**, through `initialFocus`, not Cancel.
- **Trimmed and case-insensitive**: `typed.trim().toLowerCase()`.
- **Held open while pending**: `onOpenChange` ignores Escape and the scrim until it settles, so a failure has somewhere to be reported, in a `role="alert"` line.
- **Focus on close** goes through `finalFocus`, as `depth.scrim-means-modal` sets it; the store-and-fall-back code is in `reference/web/depth/elevation.md`.

## Undo instead of confirm

For a reversible change that takes its item out of view, act at once and offer Undo:

```ts
async function archive(task: Task) {
  const before = store.snapshot(task.id);
  store.archive(task.id);
  toast("Task archived", { action: { label: "Undo", onClick: () => store.restore(before) } });
  try { await api.archive(task.id); }
  catch { store.restore(before); toast.error("Couldn't archive task", { action: retry(() => archive(task)) }); }
}
```

The Undo toast stays for the undo window dial; the failure toast follows the toast dismiss dial.
