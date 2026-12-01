# Agents and drafting

Two kinds of output the reader didn't write and can't fully predict: an agent taking actions and making claims, and text arriving as it is produced. Both fail the same way — they ask for trust instead of showing their work — and both are fixed the same way, by putting what happened where the reader can check it.

Applies `patterns.agent-shows-its-work`, `patterns.labels-name-the-action`, `patterns.reachable-without-a-pointer`, `patterns.interrupt-by-urgency`, `depth.agent-has-one-material`, `depth.scrim-means-modal`, `color.status-hues-mean-status`, `color.state-not-colour-alone`, `color.one-hue-acts`, `motion.paused-means-still`, `motion.hover-keeps-layout`, `motion.reduced-motion-substitutes`, `layout.collapsed-content-stays`.

## Rules

### Each tool call is a card

*Was patterns law 5, in part.*

**Every tool call an agent makes appears as a card in the conversation, in the order it happened — the tool's name in sentence case, its arguments, its result — never as a lone spinner.**

| Part | Holds |
|---|---|
| Header row | Status glyph · the tool's name in sentence case ("Search tasks", not `search_tasks`) · a one-line summary of the arguments ("Overdue, Riverside") · the duration once done |
| Arguments | Key and value pairs, labelled from the glossary; long values cut short with "Show all" |
| Result | A summary first ("12 tasks"), the raw result behind a disclosure |
| Approval | Only when the step needs one — inline, under the card |

The status glyph changes shape between running, done, failed and waiting for approval (`color.state-not-colour-alone`). A spinner inside the glyph is fine; a spinner instead of the card is not. Collapsed content stays in the document, for find and copy (`layout.collapsed-content-stays`).

→ On the web: `reference/web/patterns/agents-and-drafting.md`.

### Running steps are open, finished steps fold

**A step shows open while it runs, so the reader can watch it, and a failed step stays open with its error in words and a Retry where retrying is safe; how finished steps rest is the agent steps dial, and the reader's own open or closed choice wins until the conversation reloads.**

A finished step collapsed to its header keeps a long run readable; a failure folded away is a failure nobody sees.

### Approval is asked inline, under its card

*Was patterns law 5, in part.*

**A step that changes something outside the conversation — sends a message, edits records, spends money — waits for approval under its own card, with buttons that name the action and say no plainly, never in a modal, never focused by default.**

```
┌ ◌ Send email · to 3 members ─────────────────────┐
│ Subject   Site walk moved to Thursday             │
│ To        Sam, Priya, Jo                          │
└───────────────────────────────────────────────────┘
  [Send email]  [Don't send]
```

- **The buttons read alone** (`patterns.labels-name-the-action`): "Send email" and "Don't send", not "Approve" and "Reject". The approval takes the accent as the view's one action; declining is the tertiary button.
- **Never a modal** (`patterns.agent-shows-its-work`): the card above it, and the turns above that, stay in view.
- **Never focused by default**, and never answered by Enter from the composer: an approval is a decision, not a keystroke the reader was already making.
- **After the answer**, the buttons give way to a line saying what was decided ("Sent", "Not sent"), so the record stays readable.
- **Several pending steps** each keep their own buttons; "Approve all" sits above them only when every step is the same kind of action.

### Every statement opens to its evidence

*Was patterns law 5, in part.*

**The reasoning each statement opens to (`patterns.agent-shows-its-work`) — a summary's, a diagnosis's, a recommendation's — sits one level down in one fixed structure the product chooses, never a paragraph, with a way to ask about it.**

A structure the reader learns once can be checked in seconds; a paragraph of reasoning has to be read every time. One structure that has served well, in order:

| Part | Holds |
|---|---|
| Claim | The statement, in one line |
| Evidence for | Each source that supports it, linked, with the place in the source beside each point |
| Evidence against | What points the other way, said plainly |
| Ruled out | What was considered and why it was dropped |
| Couldn't check | What the agent had no access to or no data for |
| Next step | What the reader can do: confirm, change it, or ask about it |

A review card reads in order of focus the same way: what's at stake first, then the item, the first step as a tinted callout, sources folded into one group, and the decisions as buttons that each say what they do. Asking about a claim opens the conversation with the claim attached. Record the product's structure in `DESIGN.md` under `## Patterns`.

### Confidence is how well the evidence holds

*Was patterns law 5, in part.*

**Confidence is phrased as how well the record supports the claim — "Well supported: three of four sources agree" — never as a probability of an outcome.**

A percentage is read as a forecast it isn't (`patterns.agent-shows-its-work`). What would change the claim belongs under evidence against or couldn't check.

### Suggestions arrive in the flow and wait

*Was patterns law 5, in part.*

**A suggestion lands where the work happens — pre-filled in the field, the row or the draft, with a one-line reason — and stays editable until the reader accepts it (`patterns.agent-shows-its-work`).**

Accepting is the reader's action, and the suggestion carries the AI mark until they take it. What-ifs and next questions arrive pre-filled the same way, each with its reason.

### One AI mark, only on AI output

*Was patterns law 5, in part.*

**What the AI made elsewhere in the product is marked by one small glyph in the accent, once per AI-made block — not a robot avatar, not a coloured bubble — and never on chrome, on controls, or inside a surface already wearing the agent material.**

A bubble colours the content, which the reader judges in ink like any other, and an avatar gives a tool a face. Only the mark takes the colour, and a mark doesn't compete with the one action the accent marks (`color.one-hue-acts`). On everything, it means nothing (`patterns.each-fact-once`); inside the agent's material, it says what the material already says. The material itself is `depth.agent-has-one-material`.

### The agent panel is non-modal

*Was patterns law 5, in part.*

**The agent's panel is a side panel or sheet the reader can work beside, reachable by keyboard and closed by Escape when focus is inside it.**

The reader asks the agent about the thing in front of them; a modal panel hides that thing.

### An agent workspace stays inside the app

**A drafting workspace keeps the product's shell and the flow's tabs, may take the top bar's empty space, sets the conversation and the document side by side, and pins a checklist of what's left, one action per row, instead of hiding it in a menu.**

Replacing the whole screen with the agent's own layout loses the reader's place in the product and every tool around the draft. The checklist is the flow's progress (`patterns.flow-shows-the-end`).

### The composer is one bar

**The composer is one bar with a small title above the conversation: Enter sends and Shift+Enter adds a line, the send button is disabled while empty and becomes Stop while the agent works, and it offers no control for a capability the agent doesn't have.**

A model picker for one model, or an attach button that can't attach, is a promise the composer can't keep (`patterns.form-keeps-its-promise`).

### Generated text keeps every word

**Generated text is shown whole, led by its verdict as a marker, and folds past a couple of lines behind "Show more" rather than being cut.**

Shortening what the agent wrote changes what it said; folding keeps it all a click away, with the verdict readable at once.

### Live output separates the settled from the forming

*Was patterns law 6.*

**A streaming state — a live transcript, an answer being generated — shows committed text in ink and the phrase still forming muted, with a caret, and keeps the newest line in view under a fade at the top.**

Words that may still change shouldn't look final; ink that rewrites itself reads as a glitch.

| Part | Treatment |
|---|---|
| Committed segments | Ink, final; never rewritten |
| The phrase still forming | Muted, with a caret in the accent at its end |
| Speaker or time markers | The meta tier, at each change, not on every line |

A live transcription sits on a card in the agent's material, wearing `exception.ai-live` (below) while it runs, so it reads as alive and as the agent's.

### Follow the bottom only while the reader is there

*Was patterns law 6, in part.*

**Live output follows its newest line while the reader is at the bottom, stops the moment they scroll up, and offers "Jump to latest" until they return.**

Dragging a reader back down while they read something above is the commonest way a live view fights its reader.

→ On the web: `reference/web/patterns/agents-and-drafting.md`.

### Only settled text is announced

*Was patterns law 6, in part.*

**Assistive technology hears committed segments, one at a time, and never the phrase still forming.**

Announced as it changes, a forming phrase is re-read word by word until it settles.

→ On the web: `reference/web/patterns/agents-and-drafting.md`.

### Live is the brand's, never danger

**A recording or live state is the brand's — a well tinted with the accent, a thin accent ring, a soft accent glow, and level bars that move with the input — with red kept to a small live dot.**

Colour keeps live out of danger (`color.status-hues-mean-status`): a red record button reads as an error and as the destructive colour. Name it `exception.live`; its tints are re-picked per theme like any colour.

### A live indicator turns into its action in place

**On hover and on focus, a live indicator turns into the action that ends it — level bars into a stop square — in the same box, and the control is named for that action throughout, because on touch nothing hovers.**

The two share one box and cross-fade, so nothing moves under the pointer (`motion.hover-keeps-layout`). A button named "Stop recording" from the start is right on every input: a tap on touch is the stop.

### Paused, stopped and failed each offer the next step

*Was patterns law 6, in part.*

**Each state of live output offers what the reader wants next, and a failure never loses what was captured.**

| State | Shows | Offers |
|---|---|---|
| Live | Moving level bars or the one working signal | Pause; on hover and focus the control becomes Stop |
| Paused | Everything still; the forming phrase committed or dropped | View the text so far, Copy, Resume |
| Stopped | The full text, final | Copy, and whatever the product does next with it |
| Failed | What was captured, kept | Retry |

What moves while live and settles while paused is `motion.paused-means-still`.

### One working-now signal per screen

*Was patterns law 6, in part.*

**A screen shows one signal that something is working now, wherever the work is.**

Three spinners, a pulsing dot and a travelling stroke on one screen say the same thing four times, and the reader can't tell which one to wait for.

### AI at work has one gradient

**If a product has one gradient, it means AI working now: a thin stroke in the accent's hues travels round the card where the AI is working, with a soft glow, while the work runs.**

Paused, the stroke stops and the glow dims; under reduced motion it holds still (`motion.reduced-motion-substitutes`); where the reader asks for more contrast it becomes a solid accent edge. Every stop is re-picked per theme. Name it `exception.ai-live`; how it sits on the agent's material is `depth.agent-has-one-material`'s, and nothing else takes a gradient beyond the colour guide's gradient fills dial.

## Checklist

- [ ] Every tool call is a card: name in sentence case, arguments, result; the glyph changes shape by state.
- [ ] Running and failed steps show open; finished ones rest as the dial says; the reader's choice wins.
- [ ] Approvals are inline under their card, named for the action, never modal or focused by default.
- [ ] Every AI statement opens to one fixed evidence structure, with a way to ask.
- [ ] Confidence reads as how well the evidence holds, never a probability.
- [ ] Suggestions arrive pre-filled in the flow, with a reason, and wait to be accepted.
- [ ] One AI mark, once per AI-made block, never on chrome or inside the agent material.
- [ ] The agent panel is non-modal and closes on Escape.
- [ ] A drafting workspace keeps the shell and pins what's left.
- [ ] The composer is one bar; Enter sends; Stop while working; no controls for missing capabilities.
- [ ] Generated text keeps every word, led by its verdict, folded past a couple of lines.
- [ ] Live output: committed in ink, forming muted with a caret, newest line in view.
- [ ] Following the bottom stops when the reader scrolls up; "Jump to latest" brings them back.
- [ ] Only committed text is announced.
- [ ] Live and recording states are the brand's, never danger.
- [ ] A live indicator turns into its action in place, and is named for it throughout.
- [ ] Paused, stopped and failed each offer the next step; nothing captured is lost.
- [ ] One working-now signal per screen.
- [ ] The one gradient, if any, means AI working now.
