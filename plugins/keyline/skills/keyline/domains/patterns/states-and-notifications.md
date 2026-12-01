# States and notifications

Every screen has more states than the one it was designed in: empty, loading, failed, filtered to nothing, waiting on someone. And a product has things to tell the reader that aren't on the screen in front of them. Both are where a product shows whether it was finished: each state is designed, and each message goes exactly where its urgency puts it.

Applies `patterns.slow-work-says-so`, `patterns.interrupt-by-urgency`, `patterns.one-role-one-style`, `patterns.each-fact-once`, `color.status-hues-mean-status`, `color.state-not-colour-alone`, `layout.deliberate-at-every-count`, `layout.one-corner-character`, `motion.never-owns-visibility`, `type.marks-match-their-text`.

## Chosen once

| Choose at init | Options |
|---|---|
| Unread mark | a dot in the brand colour · a count in a neutral pill · a dot in ink |

## Rules

### An empty state offers the first action

*Was patterns law 9.*

**Where the reader's own data is empty, the screen says in one line what goes here and offers the one action that creates the first item — never "No items found."**

"No … found" reports a failure and sends the reader looking for the create button elsewhere. An illustration is optional; the action is not: a friendly drawing above "Nothing here yet" teaches nothing. Owner-curated collections don't get an empty state at all; they disappear (`layout.deliberate-at-every-count`). How much copy it carries is the empty-state copy dial.

### Each kind of empty says what kind it is

*Was patterns law 9, in part.*

**An empty screen says why it is empty — new, filtered, searched, failed or still loading — and offers the action that fits that reason.**

| Case | Line | Action |
|---|---|---|
| New, nothing yet | Tasks from your notes and meetings land here. | New task |
| Filtered to nothing | No tasks match "Overdue" and "Assigned to me". | Clear filters |
| Search with no results | Nothing matches "riverbank". | Search all projects |
| Failed to load | Couldn't load tasks. | Retry, and where to get help if it fails again |
| Loading | Nothing yet, or a skeleton shaped like the content — never an empty-state line, which flashes before the data | — |

Empty because filtered is not empty: name the filters and offer to clear them, or the reader concludes the data is gone.

### An empty state has a glyph

**Where the preset gives an empty state a glyph, it sits above the line and the action and never replaces either; whether it is required, its size and whether it may be an illustration are the empty-state glyph dial.**

The glyph tells the reader at a glance that the emptiness is designed, not broken. Its tile is the one exception to the depth guide's icon tile dial.

### A wait looks like what's coming

*Was patterns law 15, in part.*

**A wait takes the form its length calls for, in the place that will change: the control's own press, then its progressive label, then a skeleton of what's coming, then progress with Cancel — each at its threshold in the waits dial.**

| Wait | The reader sees | Where |
|---|---|---|
| At once | The control's own press | On the control |
| Past the pending threshold | The label turns to its progressive form ("Save" → "Saving…"), its width held, the control disabled against a second press | In the button |
| Past the skeleton threshold | A skeleton of what's coming — the rows, the panel's shape — never a centred spinner over a blank region | In the region that will change |
| Past the progress threshold | Determinate progress — "Importing 340 of 1,200" — with Cancel, and a notice when it's done if the reader has left | In the region, then a toast |

How a skeleton moves is motion's skeleton shimmer dial, and its reduced-motion form is in `domains/motion/guards.md`. What it's waiting on, when it's a person, is named (`patterns.handoff-names-who`).

→ On the web: `reference/web/patterns/states-and-notifications.md`.

### A status is the product's one marker, never a bare word

**A status shown anywhere — a table, a card, a strip, a tab — is drawn by the product's one marker component, never left as a bare word.**

Which marker it is, and where its second style may appear, is the colour guide's `status.marker` (`domains/color/status-and-exceptions.md`); its shape is `layout.one-corner-character`'s; a state inside a dense row is `domains/patterns/lists-and-tables.md`'s. Whatever it is, one component draws it in cards, tables, strips and tabs alike (`patterns.one-role-one-style`).

### Status that doesn't block goes to one attention list

*Was patterns law 22, in part.*

**The one place for attention (`patterns.interrupt-by-urgency`) is a bell where the shell keeps its tools — in the top bar or the sidebar's top — its dot in the danger colour only when an item behind it is critical, and otherwise the unread mark chosen once.**

A red dot with nothing critical behind it is an alarm the reader learns to ignore (`color.status-hues-mean-status`).

### The worst item reads as serious, not as a siren

**The most severe item reads as serious through its position, its wording and its marker, never through flashing, a full red ground or an alarm as the default mood.**

Calm under pressure is what lets a reader act; a screen that shouts at every incident has nothing left for the one that matters. Severity stays calm in colour too (`color.status-hues-mean-status`).

### A message goes where its urgency puts it

**Each kind of message takes the one form this table gives it (`patterns.interrupt-by-urgency`), and no other.**

| The message is… | Deliver it as | Because |
|---|---|---|
| About one field, as it's filled | Inline, under the field | It belongs where the eye already is |
| The result of something just done that the reader can't see happen — finished or failed out of view, or a change that took its item out of view | A toast: Retry on a failure, Undo on a change that left the view | It confirms without stopping the work |
| The result of something just done, in view | Nothing beyond the change itself | The reader watched it happen |
| A failure of something the reader waited on | In place, where it was asked — the field, the button, the dialog — with Retry | The loop closes where it opened (`patterns.slow-work-says-so`) |
| A decision that can't wait, or loses data | A dialog | It must be answered before going on |
| About something away from the screen | A notification, or a badge in the product | The reader isn't looking; don't interrupt unless it can't wait |
| Always true about the page | A line on the page | Not a message at all |

### A toast says what happened and offers one thing

**A toast says what happened, then offers the one thing to do about it.**

| Case | Write |
|---|---|
| Undo window, the item gone from view | Task archived · Undo |
| Failure, retryable | Couldn't move task — Retry |
| Background save failed, needs the reader | Couldn't save: the project was archived · View project |
| Result off screen | Note added to Riverside · Open |

Never "Successfully …" — the outcome is the message — never an exclamation mark, never an error code without words. Which cases a preset toasts is the toasts dial; where it sits and how long it stays are the toast position and toast dismiss dials. It sits on `z.toast` (`layout.layers-order-by-permanence`), enters at motion's `duration.popover` tier and leaves on the exit duration dial's menu-or-popover value (`motion.exits-get-out-of-the-way`); its auto-dismiss is a timer, not motion (`motion.exemptions-are-named`).

### Activity is grouped by time and folds

**An activity feed groups its items by time — today, this week, this month, earlier — each group folding, with what is new since the reader's last visit marked.**

A flat feed makes the reader scroll past last month to find this morning. Activity is context, not the page's lead (`domains/patterns/dashboards.md`).

### Action items are a list of targets

**Action items are a list, split by tabs with counts that turn to danger when something is late, with no introductory line, every row one click target whose action names where it goes.**

The list is for acting, so each row is a way in, and its label says where ("Review contract", not "View"); a sentence above it explaining what action items are is read once and skipped forever after.

## Checklist

- [ ] An empty state on the reader's data says what goes here and offers the first action.
- [ ] Each kind of empty — new, filtered, searched, failed, loading — says which it is.
- [ ] An empty state's glyph follows its dial and never replaces the line or the action.
- [ ] Waits take the form their length calls for, in place, each after its threshold; no centred spinners.
- [ ] Every status is the one marker component, never a bare word.
- [ ] The attention list is one bell in the shell's tools; its dot is red only when something is critical.
- [ ] The worst item reads serious, never as a siren.
- [ ] Each message goes where its urgency puts it; nothing toasts what the reader watched.
- [ ] Toasts say what happened and offer one thing, placed and timed by the toast dials.
- [ ] Activity is grouped by time, folds, and marks what's new.
- [ ] Action items are a tabbed list of targets, each naming where it goes.
