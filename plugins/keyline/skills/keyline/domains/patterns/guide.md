# Product Patterns

The other domains decide how an interface looks: its type, colour, layout, surfaces and motion. This one decides how it behaves and what it says — the label on a button, what a confirmation asks, how an agent shows its work, what happens when a save fails. **A pattern is a promise the product keeps everywhere**: once delete asks one way, every delete must, or the reader has to read every dialog to learn what it wants. Most product bugs a reviewer can't name are a pattern kept in one place and broken in another.

The laws below hold on every kind of screen and under every preset. How one kind of screen applies them — a shell, a table, a sign-in page, an agent's panel — is that screen's pattern file. How much keyboard, how much is remembered and how much copy a screen carries are dials.

## Before you start

Reads `DESIGN.md` `## Patterns`: the product's voice and nouns, its destructive pattern, its shortcut map, which pages remember their view, and the answers to the choices made once. Write copy in the project's nouns.

Boundaries: how a label or figure is set is the type guide's; what colour danger, brand and status take, the colour guide's; where things sit, which regions get a surface and which views fork, the layout guide's; what a dialog or card is built from, the depth guide's; how long anything takes to move, and everything about hover, the motion guide's. This guide decides the flow and the words, and names the owner where the rest is someone else's.

Each kind of screen has one file, read when the target is that kind of screen:

| File | Covers |
|---|---|
| `domains/patterns/shell.md` | Navigation shells, sidebars, top bars, header bars, switchers, the account menu, the shortcut map |
| `domains/patterns/lists-and-tables.md` | Tables, lists, boards, cards as a view, choosing and switching views, rows |
| `domains/patterns/filters-and-toolbars.md` | Search, filters, sort and the toolbar over a list |
| `domains/patterns/forms-and-onboarding.md` | Fields, buttons in forms, validation, sign-in, setup, creating an object |
| `domains/patterns/dashboards.md` | Home and overview pages, greetings, stat strips, figures, charts |
| `domains/patterns/timelines-and-calendars.md` | Timelines, calendars, week boards, chronologies |
| `domains/patterns/agents-and-drafting.md` | Agent and chat surfaces, tool calls, reasoning, suggestions, drafting, live output |
| `domains/patterns/dialogs-and-destructive.md` | Dialogs, confirmation, destructive actions, undo |
| `domains/patterns/states-and-notifications.md` | Empty, loading and error states, status markers, toasts, notifications, activity, action items |
| `domains/patterns/copy.md` | Voice, labels, messages, the glossary |

## Laws

### `patterns.one-role-one-style` One role, one style

*New.*

**Elements with the same role are one component with one look and one behaviour on every screen and in every portal of the product — the same size, weight, padding, corner and response — so a fix to one is a fix to all.**

A reader learns a role once: what a pill means, how a board is laid out, how a confirmation asks. Two pills drawn two ways, a board that differs between pages, a card title one step heavier on one screen, a confirm dialog that asks differently on settings than on a row: each makes the reader relearn the role, and each reads as two products stitched together. The commonest failure isn't a wrong style but a fix applied where it was asked and nowhere else, so that some screens carry the new look and some the old.

So a role is one shared component, and a change to it is made once, in that component, and reaches every screen and every portal that shows it — the operator's console and the client's portal alike. Where two elements must look different on purpose, they are two roles, named and recorded; where two versions of one role drifted, the better one wins. The other domains keep their own parts of this: one table style and one group-label style (`layout.content-on-the-page`), one floating panel and one primary button (`depth.level-follows-behaviour`), one status marker (`color.status-hues-mean-status`), one element set the same wherever it appears (`type.one-ladder-everywhere`).

→ How a request about one element becomes a change to its role, and the sweep that checks it: `system/iteration.md`.

### `patterns.labels-name-the-action` A label names its action, in one case

*Was patterns law 1.*

**A label names the action in the fewest words that still say it, a confirming button repeats its question's verb, and every element of one kind takes one capitalisation, sentence case unless the platform's convention for that kind says otherwise.**

Labels are scanned, not read: a button reads its verb — "Send", "Save changes", "Record" — not the sentence around it ("Record a voice note"). Every extra word moves the verb away from where the eye lands, and the tail is the first thing to truncate. A confirm button repeats its dialog's verb, never "OK" or "Yes", so it reads correctly without the question. How long a label may run is the label length dial.

**Sentence case in the words themselves**, labels the code generates from keys included. Title case marks every word as a name, and a label typed in capitals can't be set any other way. Capitals as a style are a type choice (the type guide's label case): a label role set in capitals is still written in sentence case, and the role sets the case. What the law asks is one capitalisation per kind of element: a product that follows a platform's title-case convention for one kind — a desktop app's menu items — records it in `DESIGN.md` and applies it to every element of that kind. A mix inside one kind is the failure.

→ Labels, menus, tooltips and generated labels: `domains/patterns/copy.md`. On the web: `reference/web/patterns/copy.md`.

### `patterns.one-voice` One voice, one vocabulary

*Was patterns laws 2 and 23.*

**The product speaks with one voice chosen for its reader, from one perspective and with one noun for each kind of thing, and shifts only its tone with the moment: plain and direct when something failed or money is moving, warm only when something good is finished.**

The voice is a decision, not a mood: who reads this, which words they already use, and how the product should leave them feeling — a bank's words carry steadiness, a game's carry play. Tone is the same voice in a different room: "Payment declined. Check the card's expiry date" and "You closed every task this week" can come from one product. What never changes is clarity.

- **One noun per kind of thing**, everywhere — navigation, breadcrumbs, headings, rows, toasts, empty states — listed in `DESIGN.md` as the glossary. A synonym in one corner reads as a second kind of thing, and the reader wonders whether an "issue" here is a "task" everywhere else.
- **Every word earns its place.** Read the line aloud; if a word can go, it goes.
- **No cleverness on an action**: "Let's do it!" hides what the button does, where "Send" says it.
- **Plain words for everyone**: no jargon the reader didn't bring, no gendered terms, no idioms that don't translate, and strings built whole so they can be translated.
- **One perspective.** "Your" only where it tells two things apart ("Your tasks" beside "Team tasks"). Whether the product ever says "we" is the "we" in copy dial.
- **Verbs that match the device**: "tap" on touch, "click" with a pointer, "select" or "choose" where both apply.

→ Voice and tone, the glossary, errors, flows and settings: `domains/patterns/copy.md`.

### `patterns.destructive-looks-alike` Destructive actions look alike, and come last

*Was patterns law 3.*

**Every action that destroys data or ends the session takes one treatment and one place, is never the default nor beside the item used most, and nothing that isn't destructive borrows its look.**

Position and treatment are recognised before words are read; when delete has a bin, clear has none and sign out sits mid-menu, the reader learns three severities that don't exist. This is **similarity** — things that look alike are read as one kind — and **serial position**: the first and last items of a list are the ones remembered, so the end of a menu is a place readers learn to find, and to avoid. Such an action is never the default focus, never the primary button of a dialog that isn't about it, and never in the corner a hurried flick lands in (`layout.actions-sit-where-the-eye-is`).

The reverse holds too: a recording or live state is not danger (`color.status-hues-mean-status`), and a cancel button is not destructive.

→ Which actions count, where each sits and how a destructive row is coloured: `domains/patterns/dialogs-and-destructive.md`.

### `patterns.confirmation-states-the-loss` A confirmation says what is lost, and asks in proportion

*Was patterns law 4.*

**A confirmation states in plain words what will be lost and asks for proof of intent in proportion to the loss — none for what can be undone, which acts at once and offers Undo — and every confirmation in the product asks the same way.**

Proof runs from nothing for the reversible to a typed word for a project, an account or a workspace, and it escalates on what is lost, not on how serious the screen looks: a bulk delete of two hundred rows deserves more than a delete of one empty project. A confirmation in front of every reversible action trains the reader to click through dialogs, which is how the dangerous one gets clicked through too. The Undo rides in a toast only where the change took its item out of view (`patterns.interrupt-by-urgency`); a change still in view is undone where it happened — moved back, toggled back, or by the product's undo shortcut — so the offer is the control itself. Deleting a project and deleting an account read the same, in the system's one dialog (`depth.level-follows-behaviour`).

→ The proof scale, the type-to-confirm dialog and Undo: `domains/patterns/dialogs-and-destructive.md`.

### `patterns.agent-shows-its-work` An agent's work can be checked where it appears

*Was patterns law 5.*

**Whatever an agent does or claims can be checked where it appears: each action it takes is shown as it happens, each statement opens to its reasoning and evidence, a step that changes something outside the conversation waits for approval beside it, and nothing it suggests runs until the reader accepts it.**

A spinner asks for trust; a visible step lets the reader check what was done and catch it going wrong. An approval in a modal hides the step and the conversation the decision depends on. A statement that can't be opened asks to be believed, and a confidence given as a probability of an outcome asks the same thing in numbers; one phrased as how well the evidence supports the claim can be weighed. A suggestion that runs on its own has stopped being a suggestion.

→ Tool calls, approvals, the evidence thread, suggestions, the AI mark, the composer and live output: `domains/patterns/agents-and-drafting.md`. The agent's material: `depth.agent-has-one-material`.

### `patterns.reachable-without-a-pointer` Every action has a path without the pointer

*Was patterns law 7.*

**Every action has a path that needs no pointer: a drag has a menu path beside it, dismissing closes only the innermost layer, and a single-key shortcut never fires while the reader is typing.**

Dragging is a shortcut, never the only way: a card that only moves by drag can't be moved by keyboard, switch access or a shaky hand, so "Move to…" sits in its menu. An Escape that closes the dialog and the panel under it throws away context the reader meant to keep. A single-letter shortcut that fires inside a text field types a command into the reader's sentence.

How much of the product runs on keys is the keyboard dial: in a tool used all day, every frequent action has a key, because the pointer is the slow path for an action repeated a hundred times. Under every preset the floor holds: everything reachable in order by keyboard, and one layer closed at a time.

→ The shortcut map and where shortcuts are shown: `domains/patterns/shell.md`. On the web, the key handler and the layer stack: `reference/web/patterns/shell.md`.

### `patterns.few-choices-up-front` Few choices up front; the rest one step away

*Was patterns law 8.*

**The path of the most frequent action offers only the choices the task has, what isn't needed every time sits one step away, and long lists and long strings are chunked without capping what the product needs.**

**Hick's law** is why: every option on the path is something to read before starting. **Progressive disclosure** is the cure — the common path visible, the rest one step away, and still in the document (`layout.collapsed-content-stays`). By **Miller's law**, chunk long lists and long strings — three groups of four navigation items, a card number in groups of four — but don't treat "seven" as a cap that cuts what the product needs.

→ Creating from a name: `domains/patterns/forms-and-onboarding.md`. Long lists in summarised groups: `domains/patterns/lists-and-tables.md`. The toolbar: `domains/patterns/filters-and-toolbars.md`.

### `patterns.nothing-shown-done-early` Nothing is shown done before it is

*Was patterns law 11.*

**A change the reader can watch — a move, a toggle, a rename, a reorder — may show at once and save behind it, but if the save fails it goes back where the reader can see it, saying what failed and offering a retry; anything irreversible, decided by the server, or seen at once by another person shows only once it is true.**

Waiting on the network for a move the reader can already see makes every action feel broken, so the screen moves now and the save runs in the background, with nothing disabled while it does. The rollback has to be seen: a card that silently snaps back reads as a missed drop, and one that silently stays reads as saved. It travels back the way it came (`motion.identity-travels`). Keep the previous state until the save confirms, and when two changes race, only the newest one's failure rolls back.

Not for sends, payments, invitations or deletes without Undo: a message shown as sent that wasn't is worse than a wait. How often a preset shows changes ahead of the save is the optimistic updates dial.

→ On the web, the rollback in code: `reference/web/patterns/lists-and-tables.md`.

### `patterns.form-keeps-its-promise` Every element keeps the promise its form makes

*Was patterns law 14.*

**What an element looks like says what it does, and it does that: anything that looks as if it acts, acts; anything that doesn't act doesn't react; and a convention is broken only for a gain the reader will feel on first use.**

A play icon opens a video, a link goes somewhere, a logo that isn't a link takes no hover state, an email address opens a message, and "Copy link" is a button, not a link to the page already open. Landing pages and articles are where these promises break, because they are built to look a certain way before anyone decides what each piece does, and a reader who clicks a dead logo or a silent play icon stops trusting the rest. A control that can't act yet is removed, or says why it can't (`color.disabled-means-unavailable`).

**Conventions are promises too** (Jakob's law): the logo goes home, search sits behind the palette key or a magnifier, the account is at the end of the navigation, a link is underlined or obviously a link, and a platform's own controls behave as that platform's do. Break one only for a gain the reader feels on first use, never for novelty.

→ Calls to action, link text and sign-up lines: `domains/patterns/copy.md`.

### `patterns.slow-work-says-so` Slow work says what it's doing, where it was asked

*Was patterns law 15.*

**Every action is acknowledged where it was taken, anything slower than the reader will wait for without wondering shows what is happening in the place it was asked for, and the result appears there too.**

The acknowledgement is the press itself, and motion's: feedback starts on the input (`motion.never-waits`). What this law adds is the wait. Past the Doherty threshold the reader starts to wonder, so the slow part runs in the background where it can (`patterns.nothing-shown-done-early`), and where it can't, the wait is honest, its form set by how long it runs (the waits dial).

**The loop closes where it opened**: the result appears where the action was taken, and what changed is visible without reading a toast. A save that succeeds silently, a filter that applies off screen, or an error reported in a corner the reader isn't looking at breaks the loop, and readers repeat the action to find out what happened.

→ The wait by its length: `domains/patterns/states-and-notifications.md`. On the web: `reference/web/patterns/states-and-notifications.md`.

### `patterns.input-is-forgiving` Input is forgiving, and the product does the remembering

*Was patterns law 16.*

**Input in any reasonable form is accepted and stored in one canonical form, choices are shown rather than asked for from memory, and the product never asks for what it already knows.**

Three laws meet here:

- **Postel's law** — spaces, dashes, case and a trailing space are valid input, normalised, never rejected for format. Errors are for what's actually wrong, and say how to fix it.
- **Recognition over recall** — recent and frequent items lead a picker; a command palette lists what it can do before the reader types; labels stay visible above fields, and a placeholder is never the only label; a filter shows its current value, not just its name.
- **Tesler's law** — default to the likely answer, infer what can be inferred, and let the product carry the complexity the reader would otherwise carry.

→ Normalising input and field anatomy: `domains/patterns/forms-and-onboarding.md`. Error copy: `domains/patterns/copy.md`.

### `patterns.flow-shows-the-end` A flow shows how near the end is, and the end is designed

*Was patterns law 17.*

**A task of several steps shows where the reader is and how much is left, and its last screen, success or failure, is built as carefully as its first.**

A visible count pulls the reader through (the goal-gradient effect), and the end is what is remembered (the peak-end rule): it says what happened in the product's nouns, shows the result, and offers the next action. A failure at the peak — a payment declined, an upload lost — gets the most careful copy in the product, never a code.

→ Progress through a flow and its end: `domains/patterns/forms-and-onboarding.md`. Flow words: `domains/patterns/copy.md`.

### `patterns.handoff-names-who` A hand-off names who it waits on

*Was patterns law 18.*

**When work passes to another person or role, the item names who it waits on and what they must do, and the person it waits on sees it as their turn.**

"Waiting on Priya to approve the budget" leaves nobody wondering; an item that only says "Pending" or "In review" leaves both sides wondering whether it's theirs, and a flow that doesn't say looks stuck. On the waiting person's screens the item is "your turn", which is the one thing a dashboard opens on (`domains/patterns/dashboards.md`).

### `patterns.each-fact-once` Each fact once

*Was patterns law 21.*

**A number or sentence appears once, where it is acted on.**

Each repeat is one more thing to read before the reader finds what changed, and makes the screen look generated rather than designed. A value shared by every row is said once, above them. What to cut: `domains/patterns/copy.md` and `domains/patterns/lists-and-tables.md`.

### `patterns.interrupt-by-urgency` A message interrupts only as much as it must

*Was patterns law 22.*

**A message is delivered as loudly as its urgency and no louder — beside what it is about, as a passing note only for what the reader can't see happen, as a question that stops the work only when it can't wait — and status that doesn't block the current task goes to one place for attention, never a banner.**

A banner stacked for every notice pushes the work down and teaches the reader to ignore the one that matters, so a banner is kept for a state that blocks the whole screen. A dialog for what could have been a line spends attention on nothing, and so does a toast for what the reader watched happen. What they can't see happen is work finished or failed out of their view — in the background, on another page — and a change that took its item out of view, whose note carries the Undo; a change they watched, its item still in view, needs no note. A failure of something they waited on is reported where they asked, not in a note (`patterns.slow-work-says-so`). The place for attention is one place, because two split one queue in two; it holds only what needs the reader, and calls for them loudly only when something is critical.

→ Where each message goes, toasts and the attention list: `domains/patterns/states-and-notifications.md`.

## Dials

| Dial | editorial | product | expressive |
|---|---|---|---|
| Label length | 1–3 words | 1–2 words, verb first | A call to action may run to a short phrase (was patterns law 1) |
| Keyboard | Keyboard order, skip link, Escape | Palette, list movement, single-key actions, shown in menus | Keyboard order and Escape (was patterns law 7) |
| View memory | Reset on arrival | Remembered per page on pages worked daily (`domains/patterns/lists-and-tables.md`) | Reset on arrival |
| Optimistic updates | Rare | Default for moves, toggles, renames, reorders | Rare (was patterns law 11) |
| Undo window | 5–8s | 5–8s | 5–8s |
| Waits | as product | Acknowledged on input; a pending label from ≈ 400ms; a skeleton from ≈ 1s, held at least ≈ 300ms once shown; progress with Cancel past ≈ 10s | as product (was patterns law 15) |
| Empty-state copy | One sentence and the action | One line and the action | A headline, a line and the action (was patterns law 9) |
| Empty-state glyph | Optional | A large tile on a page that is empty, a compact one in an empty section | An illustration allowed; the action still required |
| Tone at rest | Plain, close to the reading | Plain and brief; warmth only at finished work | The brand's voice, still plain on errors and payments (was patterns law 23) |
| "We" in copy | Never | Never | Never (was patterns law 23) |
| Agent steps | Finished steps collapsed to one line each | Finished steps collapsed to their header | Finished steps collapsed to one line each |
| Conversation layout | as product | No avatar per message; the reader's turns at the end edge on a light tint, at most about two-thirds of the panel; the agent's full width with no fill | as product (was patterns law 5) |
| Toasts | Failures and Undo only | Failures, Undo, and results off screen | Failures and Undo only |
| Toast position | Bottom centre, under the reading column | Bottom end corner — bottom right in a left-to-right script — clear of the sidebar | Bottom centre |
| Toast dismiss | as product | ≈ 5s, paused while hovered or focused; with Undo, the undo window; a failure stays until acted on or closed | as product |
| Filter controls | Text labels | Text labels; icons with tooltips are an optional change on a plan | Text labels (was patterns law 8) |
| Sign-in surface | The page, no card | The page, no card; a card is an optional change on a plan | The page or a card |
| Sign-in column width | ≈ 360px | ≈ 360px | ≈ 360px |
| Figures | `layout.content-on-the-page` | as editorial; where a table sits below, its figures filter it (`domains/patterns/dashboards.md`) | as editorial |
| Sidebar row height | — | ≈ 30px | — |
| Header bar height | — | ≈ 44px | — |
| Header-bar title | — | the nav size; any ladder size up to 24px; above 24px is a recorded override | — |
| Table row / group bar height | ≈ 44px / — | ≈ 44px / ≈ 36px | as editorial |
| Table paging | None; a short list shows whole | ≈ 10 rows a page | None |
| Calendar spans | — | Week, 3 days, Day | — (was patterns law 10) |
| Room for translation | Strings 30–40% longer fit | as editorial | as editorial |

**Chosen once.** Good products go both ways on these, so no preset has a default: `init` asks, and `DESIGN.md` records the answer.

| Choose at init | Options | From |
|---|---|---|
| Shell | a sidebar holding every destination · a slim top bar for product-wide pages, with a column per object holding its sections (`domains/patterns/shell.md`) | new |
| Page actions | at the end of the header bar, as quiet buttons · in the heading row of the section they act on, the header bar keeping the breadcrumb and at most one primary (`domains/patterns/shell.md`) | new |
| First view of a list | a table, other views behind a toggle · the view the content's shape suggests (`domains/patterns/lists-and-tables.md`) | (was patterns law 10) |
| Selected segment | a raised segment on a recessed track · a brand tint, as the current item takes (`domains/patterns/filters-and-toolbars.md`) | new |
| Unread mark | a dot in the brand colour · a count in a neutral pill · a dot in ink (`domains/patterns/states-and-notifications.md`) | new |
| Table header style (`table.style`) | framed · group bar · unframed (`domains/patterns/lists-and-tables.md`) | new |
| Dashboard shape | figures with their context, for a reader watching outcomes · status grouped by object, for an operator working many objects (`domains/patterns/dashboards.md`) | (was patterns law 12) |
| Secondary button | flat grey, no edge · bordered (`domains/patterns/forms-and-onboarding.md`) | new |
| Field | a grey well, no border · a bordered field (`domains/patterns/forms-and-onboarding.md`) | new |
| Sign-in art | none · art generated in the brand's colours · a photograph · a gradient wash (`domains/patterns/forms-and-onboarding.md`) | (was patterns law 13) |
| Status groups on a timeline | neutral group rows with a count, the status colour on the items · group rows tinted by their status (`domains/patterns/timelines-and-calendars.md`) | new |
| What a chronology spans | the whole arc — the last thing done, what is overdue, what is next and the key points between · from now to the next action items (`domains/patterns/timelines-and-calendars.md`) | new |

How a status is marked is chosen once too, as the colour guide's `status.marker`; `domains/patterns/states-and-notifications.md` applies it.

The `glass` preset carries no pattern dials; take them from the preset nearest the reader.

**Keyboard.** Product readers repeat; editorial and expressive readers arrive, read and leave, so a palette there is a feature nobody discovers. Every preset keeps the floor of `patterns.reachable-without-a-pointer`.

**Waits.** 400ms is the Doherty threshold, past which a reader starts to wonder whether anything happened. Each form shows only once its threshold passes, so a fast response never flashes it, and a skeleton once shown stays long enough not to flicker twice.

**Toasts.** Which toasts appear at all is `patterns.interrupt-by-urgency`'s; the dial picks which of those a preset sends. An editorial or expressive reader isn't running work in the background, so a result off screen is rare enough to need no note of its own.

**Toast position and dismiss.** Starting points, not checks: an existing design's values stay unless the user asks. In a product the start side holds the sidebar and the work, so the toast takes the far corner; on an editorial or expressive page it sits under the centred column it belongs to. On a phone it is bottom centre at every preset, the page's width less its gutters, above any bottom bar. Several stack, the newest nearest the edge. Five seconds reads a short sentence and its action twice; the pause on hover and focus is there because a note that leaves while the reader is reaching for its action breaks the action. A failure doesn't time out: one that leaves unread is a failure nobody saw.

**"We" in copy.** A product's errors and buttons speak from the reader's side, and "we" is nobody the reader can see. No preset uses it. A product that wants to speak as its makers on a brand page records that as a decision in `DESIGN.md`; an error or a payment never does. Quotations and the reader's own content are exempt.

**Conversation layout.** Two speakers don't need faces to be told apart, and the agent's turns hold tables, cards and code that need the width. A product that names each speaker instead, or gives both turns a fill, records it: it is taste, offered on a plan as optional, never a fix.

**Filter controls.** Filters keep their words: a row of icons asks the reader to hover each to learn what it filters. A product whose toolbar must fit beside its page actions on narrow screens may take icons with tooltips, each showing its active state; it is an optional change on a plan. A view toggle is a different control, with its own rule in `domains/patterns/filters-and-toolbars.md`.

**Sign-in surface.** On a page holding nothing but a form, the page is the surface: a card round it is a box round nothing. A product that wants the card may have it; it is taste, never a fix.

**Sizes.** The row, bar and paging values are where products have landed, and starting points for a new system, not checks; an existing design's values stay unless the user asks.

## Building it for a project

1. **Write the voice in a line**, and the glossary: one noun per kind of thing, in the reader's words (`patterns.one-voice`).
2. **Ask the choices made once**, from the table above, and record the answers.
3. **List the shared components by role** — button tiers, field, select, menu, dialog, table, group bar, marker, toast, empty state — one each (`patterns.one-role-one-style`).
4. **List the destructive and session-ending actions**, where each sits, and the proof each asks (`domains/patterns/dialogs-and-destructive.md`).
5. **Write the shortcut map** at the keyboard dial's depth (`domains/patterns/shell.md`).
6. **List the pages that remember their view**, and the ones pinned to a default (`domains/patterns/lists-and-tables.md`).
7. **Set the agent conventions**, if there is an agent: step cards, approvals, the evidence structure, the mark (`domains/patterns/agents-and-drafting.md`).
8. **Write the setup list**, required apart from helpful (`domains/patterns/forms-and-onboarding.md`).
9. **Wireframe each new page type** before building it, and show structural choices as concepts side by side (`system/iteration.md`).

## Auditing existing code

Collect evidence per law, then audit each screen against the checklist of its pattern file. Evidence per law:

- **`patterns.one-role-one-style`.** Each role's computed size, weight, padding, corner and behaviour across every route and portal; two components for one role; a fix present on some screens and not others.
- **`patterns.labels-name-the-action`.** Labels in title case or typed in capitals; buttons that are sentences; "OK", "Yes", "Submit"; generated labels shown raw; two capitalisations in one kind of element.
- **`patterns.one-voice`.** Two nouns for one kind of thing; errors with "Oops", "Uh-oh", "Whoops" or "we"; cute action labels ("Let's go!", "Yes please"); "Your" on every navigation item; "click" in a touch layout; strings concatenated from fragments; jargon the reader didn't bring; two voices on one screen.
- **`patterns.destructive-looks-alike`.** Destructive items with icons, mid-menu, default-focused or styled differently from each other; live states in danger.
- **`patterns.confirmation-states-the-loss`.** Bespoke confirm dialogs; the platform's bare confirm; confirms in front of reversible actions; large deletes with no typed word; bodies that don't say what is lost.
- **`patterns.agent-shows-its-work`.** Spinners standing in for agent steps; approvals in modals; AI statements with no way down to their reasoning; confidence as a percentage; suggestions that run on their own.
- **`patterns.reachable-without-a-pointer`.** Drags with no menu path; Escape handlers that close more than one layer; single keys firing in inputs; frequent actions with no key where the dial asks for one.
- **`patterns.few-choices-up-front`.** Launchers with more than two or three choices; long flat lists; long strings unchunked.
- **`patterns.nothing-shown-done-early`.** Moves awaiting the server; silent rollbacks; optimistic sends, payments or invitations; boards disabled while saving.
- **`patterns.form-keeps-its-promise`.** Play icons with no video; hover on logos that aren't links; plain-text email addresses; copy controls built as links; dead controls; conventions broken for novelty — a logo that doesn't go home, search hidden in a menu.
- **`patterns.slow-work-says-so`.** Async actions with no pending state; centred spinners over blank regions; long jobs with no progress or Cancel; results shown away from where they were asked for; silent saves.
- **`patterns.input-is-forgiving`.** Inputs that reject spaces, dashes, case or a trailing space; placeholders as labels; pickers with no recent items; questions the product could answer itself.
- **`patterns.flow-shows-the-end`.** Multi-step flows with no position or count; a last screen that says only "Success" or "Done"; failure copy with a code and no next step.
- **`patterns.handoff-names-who`.** Hand-offs shown as a bare "Pending" or "In review".
- **`patterns.each-fact-once`.** A figure or sentence shown twice; tags on every row; marketing subtitles in product screens; hash identifiers under titles.
- **`patterns.interrupt-by-urgency`.** Non-blocking status as banners; several notification places; dialogs for what could be a line; toasts for moves the reader watched; a red dot with nothing critical.

Click through every flow once with the keyboard alone, and once with the network throttled to failure. Feedback rounds, the sweep after a change and the decision log: `system/iteration.md`.

## Writing back to DESIGN.md

- **`## Patterns`**: the voice in a line, and how the tone shifts (errors, payments, finished work); the glossary, one noun per kind of thing; the row second-line formula; the destructive items and the proof each needs; the shortcut map; which pages remember their view and which are pinned; the agent-step conventions; the setup list, required apart from helpful; the answers to the choices made once.
- **`## Components`**: one row per role, naming its one component (`patterns.one-role-one-style`).
- **`## Decisions`**: a dial moved from the preset — icons for filters, a card round sign-in, "we" in a brand voice, a named chat layout — with its reason.

## Checklist

- [ ] One component per role, one look and behaviour on every screen and portal.
- [ ] Labels are the verb in the fewest words; confirm buttons repeat the verb; one case per kind of element.
- [ ] One voice, one perspective, one noun per kind of thing; tone shifts with the moment.
- [ ] Destructive actions share one treatment and place, are never the default, and nothing else borrows their look.
- [ ] Confirmations say what is lost and ask in proportion; the reversible gets Undo.
- [ ] An agent's actions, claims and suggestions can be checked where they appear; nothing runs unaccepted.
- [ ] Every action has a path without the pointer; Escape closes one layer; no single key fires while typing.
- [ ] Only the choices the task has, up front; the rest one step away; long lists and strings chunked.
- [ ] Nothing shows done before it is; failed saves roll back visibly with a retry.
- [ ] Every element does what its form promises; conventions kept.
- [ ] Slow work says what it's doing where it was asked; results land there.
- [ ] Input is forgiving; choices are shown; nothing asked that the product knows.
- [ ] Flows show position and what's left; the end, success or failure, is designed.
- [ ] Hand-offs name who they wait on.
- [ ] Each fact appears once.
- [ ] Messages interrupt only as much as they must; non-blocking status goes to one place.
