# UI copy

Copy in a product is interface, not prose: it is scanned in passing, compared across screens, and read again a thousand times. Each rule below makes a label faster to recognise the second time. Several follow the platform style guides on writing — Apple's Human Interface Guidelines among them — restated here in Keyline's terms.

Applies `patterns.one-voice`, `patterns.labels-name-the-action`, `patterns.each-fact-once`, `patterns.input-is-forgiving`, `patterns.flow-shows-the-end`, `patterns.form-keeps-its-promise`, `color.status-hues-mean-status`, `color.encoding-has-a-key`, `type.cut-text-reads-in-full`.

## Rules

### Voice is written down once

*Was patterns law 23, in part.*

**The voice `patterns.one-voice` decides is written in one line under `## Patterns`, with the glossary as its vocabulary.**

"Plain and direct, like a colleague who knows the work." A voice that isn't written down drifts with whoever wrote the last screen.

### Tone moves with the moment

**Each moment takes the tone `patterns.one-voice` gives it, written like this.**

| Moment | Tone | Write |
|---|---|---|
| A payment fails | Plain, specific, no apology theatre | Payment declined. Check the card's expiry date or use another card. |
| A save fails | Plain, with the way out | Couldn't save the draft. Your changes are kept here — Retry |
| A goal is reached | Warm, brief | Every task closed this week. |
| First run | Welcoming, short, useful | Projects you create or join appear here. |

How warm the product is at rest is the tone dial.

### Verb first, the object only when needed

*Was patterns law 1, in part.*

**A button leads with its verb and adds its object only when two verbs could be confused, and a destructive button always names its object.**

One primary action on a screen needs no object ("Save"). Two that could be confused do ("Save draft", "Publish"). A destructive button takes its object ("Delete project") because the object is what's lost.

| Instead of | Write | Why |
|---|---|---|
| Record a voice note | Record | The surrounding screen already says what is recorded |
| Submit | Send · Save changes · Create project | Say what happens, not that a form was posted |
| OK · Yes | Delete project · Sign out | `patterns.labels-name-the-action` |
| Click here to view details | View details · or make the row itself the link | "Click here" carries no information out of context |
| Manage Team Members | Members | The verb is implied by the page; the case is `patterns.labels-name-the-action`'s |
| Let's do it! · Sounds good! | Send · Create project | No cleverness on an action (`patterns.one-voice`) |
| Your settings · My projects | Settings · Projects | One perspective (`patterns.one-voice`): with one kind, the possessive adds nothing |

### A label covers everything behind it

**A label names everything its item leads to, not one part of it.**

"Request a feature" on an item that also takes questions and bug reports hides two-thirds of it; "Help & feedback" covers all three.

### Spell symbols out

**Write the word, not the symbol or code standing for it: "Section 4.2", not "§ 4.2".**

A symbol is a code the reader has to know; the word isn't.

### A menu group's labels are all verbs or all places

**Within a menu group the items are all actions or all places, never a mix; a menu holding both parts them into groups, actions last; and an ellipsis on an item means it asks for more before acting.**

"Rename", "Duplicate", "Move to…", "Delete" is all verbs; "Settings", "Members", "Billing" is all places. A mixed menu makes the reader read every item to learn what kind it is.

### A tooltip says what a text button would

**The tooltip on an icon button says the words a text button would, plus its shortcut: "Filter F".**

The tooltip is the button's label, so it follows the label rules; the shortcut there is where the reader learns it (`domains/patterns/shell.md`). It opens on focus and tap too (`type.cut-text-reads-in-full`), with the platform's default placement and delay (the motion guide's hover section).

### Sentence case, generated labels included

**The case `patterns.labels-name-the-action` sets reaches every title, column header, tab, field name and toast, labels generated from keys included; acronyms, proper nouns and other products' names stay as written.**

"Export to CSV", "Connect GitHub". Labels assembled from keys — field names, column headers, tool names, toasts that arrive from a schema or a config — are where Title Case slips back in, so check them whenever a sweep passes (`system/iteration.md`). Prefer a hand-written label map for anything the reader sees often; a converter with an exception list for acronyms is the fallback for long-tail keys, tool names and imported fields.

→ On the web, the converter and the case check: `reference/web/patterns/copy.md`.

### No internal vocabulary reaches the screen

**No tool, interface or probe name, no developer hint, and no "sample", "synthetic", "simulated" or "placeholder" badge reaches a screen a reader sees.**

The reader's nouns come from the glossary, never from the code. A product shown to a client or a reviewer must not look staged: a badge saying "sample data" makes every figure beside it doubtful.

### One noun per kind of thing

*Was patterns law 2, in part.*

**The glossary `patterns.one-voice` asks for is recorded in `DESIGN.md` in this shape, and checked before a new screen names anything.**

```markdown
## Patterns

**Voice** — plain and direct, like a colleague who knows the work; warm only when something is finished.
**Nouns** — task (never "issue", "item" or "action"); note (a recording once processed); project; member (never "user" in the interface).
**Row second line** — `{kind} from {origin}`; origin is the project, or "Personal" for notes outside one.
```

Match the reader's own language: the term their trade uses.

### Cut what repeats or says nothing

*Was patterns law 21, in part.*

**Cut tags true of every row, marketing subtitles, sub-lines restating a figure, identifier hashes under titles, AI badges on everything, tags that justify nothing, and help nobody needs.**

Each is a repeat `patterns.each-fact-once` cuts. A hint that tells the reader to fill in the field they are already looking at is a hint nobody needs.

### An error says how to fix it

**An error says what to do, not what went wrong inside, in positive words, without blame, as close to the problem as it can sit.**

| Instead of | Write | Why |
|---|---|---|
| Invalid date range | Enter a date after the start date | The reader needs the fix, not the verdict |
| That password is too short | Use at least 8 characters | Say the rule as the way through |
| Invalid format | Add the year | Name the fix, not the rule broken |
| Don't use numbers or symbols | Use only letters | Positive instructions read faster and don't scold |
| Oops! Something went wrong | Couldn't load the report — Retry | Interjections sound insincere at the worst moment |
| We're having trouble loading this | Couldn't load this page | Name what failed; "we" is the "we" in copy dial's |
| You entered an invalid email | Enter an email like name@example.com | Don't blame; show the shape that works |

A field's error replaces its hint (`domains/patterns/forms-and-onboarding.md`). An error many people hit is a design problem: change the field or the flow so it can't happen, rather than polishing the message.

### Flows use one set of words

**A task of several screens uses one set of words for moving through it, the same across every flow in the product.**

- **Start** with the task's name or "Get started", once, on the first screen only.
- **Between steps**, "Continue" or "Next", or the next step's name ("Choose a plan") — one choice, kept everywhere.
- **Back** is "Back", never "Previous" on one screen and "Return" on another.
- **End** on what happened and what's next ("Project created · Open project"), not a bare "Done" or "Success" (`patterns.flow-shows-the-end`).

### A setting is labelled by what it controls

**A setting is labelled by the thing it controls and described by what happens when it's on, and a reader sent to a setting gets a link that opens on its row.**

"Weekly summary" — "Email a summary of the week's tasks every Monday." The reader infers the off state. "Go to Settings › Notifications › Email" is a path the reader has to walk; a link is one click.

### Explainers sit beside what they explain

**An explanation moves into an information glyph beside the thing it explains, opening on tap, hover and focus alike; a disclaimer or qualifier that changes the meaning stays on the page, as a marker.**

A paragraph of explanation above every section is read once and then scrolled past forever. A qualifier that changes what a figure means — "estimated", "excludes tax" — is not optional reading, so it stays in view (`color.encoding-has-a-key`).

### Words anyone can read

**The plain words and whole strings `patterns.one-voice` asks for are written like this, and images are described by what they're for.**

- **Plain words.** "Sign in", not "Authenticate"; "Couldn't connect", not "Network error 503". A term of the trade is fine when the reader is in that trade; the glossary decides.
- **Whole strings.** Never build a sentence from fragments; keep it whole with a placeholder (`Delete "{name}"?`), leave room for longer text (the room for translation dial), and format dates, numbers and plurals with the platform's own rules.
- **Images by purpose.** A chart's description says what it shows ("Sign-ups doubled in March"); a decorative image says nothing at all.

→ On the web: `reference/web/patterns/copy.md`.

### Links and calls to action say where they go

*Was patterns law 14, in part.*

**A call to action names what happens next, a link names its destination, and a sign-up field has a visible label and says what will arrive and how often.**

On a landing page or an article the words are most of the interface:

| Instead of | Write | Why |
|---|---|---|
| Get started · beside Start free | Start free · Book a demo | Each call to action names what happens next, so two can't be mistaken for each other |
| Learn more · Click here | Pricing · Read the case study | Link text names its destination, and still does in a list of links read out of context |
| An email field labelled only by "you@example.com" | "Email" above the field; "One essay a month. Unsubscribe any time." below it | A placeholder vanishes on typing; the line says what arrives and how often |

### Counts agree with their noun

**A count agrees with its noun — "1 task", "3 tasks", "No tasks", never "0 task(s)" — and takes a status colour only when it reports a problem.**

Plural rules differ by language, so they come from the platform once there is more than one language. A plain count stays in ink (`color.status-hues-mean-status`); a count in navigation is the colour guide's counts in navigation dial.

## Checklist

- [ ] The voice is written in one line under `## Patterns`.
- [ ] Each moment's tone is written as the tone table writes it.
- [ ] Buttons lead with the verb; the object only when needed; destructive buttons name it.
- [ ] Each label covers everything behind it.
- [ ] Symbols are spelled out.
- [ ] Each menu group is all verbs or all places, actions last; an ellipsis means more is asked.
- [ ] Icon-button tooltips say the text label plus the shortcut.
- [ ] Sentence case everywhere, generated labels included.
- [ ] No internal vocabulary or staging badges on screen.
- [ ] One noun per kind of thing, recorded.
- [ ] Repeats and empty words are cut.
- [ ] Errors say how to fix it, positively, without blame.
- [ ] Flows use one set of moving words.
- [ ] Settings are labelled by what they control; links go to the row.
- [ ] Explainers sit beside what they explain; meaning-changing qualifiers stay in view.
- [ ] Plain words, whole strings, images described by purpose.
- [ ] Calls to action and links say where they go; sign-up fields say what arrives.
- [ ] Counts agree with their noun; problem counts alone take colour.
