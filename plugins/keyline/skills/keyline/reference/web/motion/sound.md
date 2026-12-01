# Interface sound on the web

How the sound rules in `domains/motion/patterns.md` hold in a browser. Whether a preset allows sound at all is the sound dial in `domains/motion/guide.md`.

- **Synthesise with Web Audio** rather than shipping files: an `AudioContext` with an oscillator and a gain envelope needs no request and no decode, so the sound lands with the input.
- **Arm the context on every activation gesture:** `pointerdown`, `keydown` and `touchstart`, each calling `ctx.resume()`. Hover is activation in no engine, and a keyboard Enter dispatches `click`, not `pointerdown`, so a pointer-only unlock leaves keyboard users in silence for ever. `wheel` activates nothing; leave it out.
- **Hover sounds for `pointerType === "mouse"` only**, deduplicated per element: a touch tap fires `pointerover` just before `click`, and plays both.
- **Dense surfaces opt out of hover sound** with an attribute on the container (`[data-quiet-hover]`), checked with `closest()` before playing.
- **The mute is read at the top of playback**, not at the listener, so it applies to input already in flight; it persists in `localStorage`, with every access wrapped in `try/catch` so a blocked store can't throw.
