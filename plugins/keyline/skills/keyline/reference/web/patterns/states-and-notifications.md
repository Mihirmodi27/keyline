# Waits on the web

The code behind the waits in `domains/patterns/states-and-notifications.md`: a pending state that appears only once its threshold passes.

## Show it only once the threshold passes

```tsx
function usePending(pending: boolean, after = 400) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!pending) return setShown(false);
    const t = setTimeout(() => setShown(true), after);
    return () => clearTimeout(t);
  }, [pending, after]);
  return shown;
}

// <button disabled={saving} style={{ minWidth }}>{usePending(saving) ? "Saving…" : "Save"}</button>
```

The `minWidth` holds the button's width while its label changes. A skeleton, once shown, stays for the waits dial's minimum, or a response that lands just after the threshold makes the region flicker twice: keep the time it appeared and delay its removal until the minimum has passed.

A region that is loading says so to assistive technology with `aria-busy="true"` while the skeleton shows.
