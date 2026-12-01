# Agents and live output on the web

The code behind `domains/patterns/agents-and-drafting.md`: the tool-call card, following the bottom, the top fade and announcing settled text.

## The tool-call card

```tsx
<details open={state !== "done"} className="tool-call">
  <summary>
    <StatusGlyph state={state} />
    <span className="tool-name">{label(tool.name)}</span>
    <span className="tool-args">{summarise(tool.args)}</span>
    {state === "done" && <time>{formatDuration(ms)}</time>}
  </summary>
  <ArgsList args={tool.args} />
  <ToolResult result={result} />
</details>
```

A native `<details>` keeps the content in the page (`layout.collapsed-content-stays`). The reader's own open or closed choice lives in component state, ahead of the default.

## Following the bottom

```ts
function useFollowBottom(el: HTMLElement | null, deps: unknown[]) {
  const atBottom = useRef(true);
  useEffect(() => {
    if (!el) return;
    const onScroll = () => {
      atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [el]);
  useLayoutEffect(() => {
    if (el && atBottom.current) el.scrollTop = el.scrollHeight;
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
  return atBottom;
}
```

## The top fade

The fade says more is above, and costs nothing to layout:

```css
.live-scroll {
  mask-image: linear-gradient(to bottom, transparent 0, #000 32px);
}
```

## Announcing settled text

Put committed segments in a polite live region (`aria-live="polite"`), one segment at a time, and keep the forming phrase out of it. A visually hidden region beside the visible text is often simpler than making the visible list live.
