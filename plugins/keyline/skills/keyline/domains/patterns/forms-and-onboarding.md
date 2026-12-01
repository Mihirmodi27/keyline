# Forms and onboarding

A form asks the reader for something, and every field is a question they have to read, answer and get right. Onboarding is the first form a product shows, and the one that decides whether there is a second. Both ask for as little as the product needs, in the order that answers shape the rest, and both end somewhere designed.

Applies `patterns.input-is-forgiving`, `patterns.few-choices-up-front`, `patterns.flow-shows-the-end`, `patterns.one-role-one-style`, `patterns.labels-name-the-action`, `layout.space-groups`, `layout.fill-the-container`, `layout.one-set-of-edges`, `layout.controls-in-a-row-match`, `layout.one-reading-measure`, `color.status-hues-mean-status`, `depth.translucency-is-earned`, `type.registers-stay-apart`.

## Chosen once

| Choose at init | Options |
|---|---|
| Secondary button | flat grey, no edge · bordered |
| Field | a grey well, no border · a bordered field |
| Sign-in art | none · art generated in the brand's colours · a photograph · a gradient wash |

## Rules

### The field that decides the rest goes first

*Was patterns law 13.*

**The field whose answer changes what follows comes first and full width — a category before the free text — and the fields it shapes appear in place once it is answered, without moving anything above them.**

Asking for the free text first makes the reader write before they know what kind of thing they're writing, then reshuffles the form under them. Order a form by dependency, not by importance:

| Instead of | Do |
|---|---|
| Description, then Category | Category, full width, then the fields it shapes, then Description |
| Free text, then "Is this private?" | Private or shared first, if it changes who can be mentioned |
| Every field shown, half disabled | Fields appear once the deciding answer allows them, in place |

The deciding field is full width because it is the one question every reader answers; the rest can sit in pairs.

### Label above, hint below, the error in the hint's place

*Was patterns law 13, in part.*

**Every field has its label above, its hint below where the format isn't obvious, and its error in the hint's place, so an error never adds a line or moves the field below.**

The label leads by weight and tier, not by size: a field label in the type guide's label role and its hint in the meta role, a tier quieter (`type.each-role-owns-a-signal`). The hint's line is reserved, so the swap moves nothing. Validate when the reader leaves a field and when they submit, not on every keystroke, and clear a field's error as soon as its value changes. An error takes its colour from `color.status-hues-mean-status` and says how to fix it (`domains/patterns/copy.md`). An optional field says "(optional)" beside its label; a required one needs no mark when most are required.

→ On the web, the field's wiring: `reference/web/patterns/forms-and-onboarding.md`.

### Nested groups step down

**A group of fields inside another group steps down a size or a weight from its parent's heading and takes its own space, and a heading never sits beside its fields as if it were one.**

Labels sit above fields, never side by side with headings, or the reader can't tell a heading from a label. Label to field is tight and field to field is not (`layout.space-groups`), which groups the form without a border round every field.

### Help text is reading copy

**Help and explanation inside a form are reading copy: reading leading and the reading measure, even inside a dense tool.**

A paragraph of help stretched to the panel's width at interface leading is the commonest failure of `layout.one-reading-measure` in a product (`type.registers-stay-apart`).

### A form's failure is one line above its button

**A failure of the whole form — the server refused, the network dropped — is one line with an icon above the primary button, saying what to do next, and every field keeps what the reader typed.**

A form that clears itself on failure makes the reader type everything twice, and an error at the top of a long form is off screen when it appears.

### Three button tiers

*Was patterns law 13, in part.*

**Actions take three tiers — a filled primary, a quieter secondary, a borderless tertiary; a form has one primary reading its verb, and each card or group of rows may hold its own.**

Each tier is one component (`patterns.one-role-one-style`), and how the secondary is drawn is the secondary button choice. Cancel on an unsaved form is the tertiary (`domains/patterns/dialogs-and-destructive.md`). Any finish on the primary is the depth guide's primary button finish dial.

### In a pair, the primary comes last

**Where a primary and a secondary or tertiary sit side by side outside a dialog — a form's footer, a card's actions, an inline edit — the primary sits last in reading order, at the end, with the other before it: on the right in a left-to-right language, mirrored in a right-to-left one.**

The eye reads the alternative on its way and finishes on the commitment, which is where a dialog puts its primary (`layout.actions-sit-where-the-eye-is`), so a pair outside a dialog keeps the dialog's order: Cancel, then the action. A pair that leads with the primary on one screen and ends with it on the next makes the reader read both buttons every time (`patterns.one-role-one-style`). A destructive primary sits last too, where `patterns.destructive-looks-alike` already puts it, and a setup footer's Skip and primary keep the same order (below).

### Submit sits at the end of the fields

**A form's submit sits at the end of its fields, on their shared edge, where the reader arrives once the last field is done; a footer that follows the scroll is not the default.**

When every field is required, the reader has to pass each one, so the button belongs where they finish; a button they can reach first invites a submit that fails on the fields below. A footer pinned to the bottom of the window is a recorded choice for a long form edited a few fields at a time, such as a settings page, never a default for a form filled top to bottom.

### Fields and pickers are the system's own

**Every field takes the one field style chosen for the product, and every select, date picker and menu is the design system's one component for its role, never the platform's unstyled default.**

Both field styles are good, so the style is the field choice. An unstyled default select beside the system's inputs is a second kit in one row (`layout.controls-in-a-row-match`). On a touch platform whose native picker is the convention, the system's component may open the native picker, which is the convention there (`patterns.form-keeps-its-promise`).

### Size the input to the job

**An input's size follows the job: a real drop area where uploading is the step, a plain button for one requested file, and a modal, not a side panel, for a quick answer.**

A full drop area for one optional attachment shouts; a small button where the whole step is an upload hides the step. A side panel opened for a one-line answer moves the reader's eye across the screen for nothing.

### Input is normalised, not rejected

*Was patterns law 16, in part.*

**A field accepts what people type in any reasonable form, keeps it visible as typed, and normalises it when the reader leaves the field or submits.**

| Field | Accept | Store |
|---|---|---|
| Email | Capitals, leading and trailing spaces | Trimmed, domain lower-cased |
| Phone | Spaces, dashes, brackets, a leading `+` or `00` | One international form |
| Card, bank and other codes | Spaces and dashes, pasted in any grouping | Digits only; shown back in groups of four |
| Date | "12 Mar", "12/3", "tomorrow", a picker | One date format; shown in the reader's locale |
| Amount | "1,200", "1200.00", a currency symbol | A number in the smallest unit |

The field asks for the right keyboard and lets the platform fill what it already knows. An error names the fix, not the rule broken (`domains/patterns/copy.md`).

→ On the web: `reference/web/patterns/forms-and-onboarding.md`.

### A sign-in screen is a form with nothing else

*Was patterns law 13, in part.*

**A sign-in screen holds a title, one muted line, the fields, one brand button and the other path as a link, in one column at the sign-in column width; on a wide screen an art panel may take the other half, and on a phone the form stands alone.**

| Region | Holds |
|---|---|
| The form column | "Sign in", one muted line, the fields, the one primary ("Sign in", "Create account", "Send link"), the other path as a link ("Create an account") |
| The art panel, from a wide breakpoint | The panel below, on the other half |
| A phone | The form alone; the art is decoration and goes first |

Whether the form sits on the page or in a card is the sign-in surface dial. The art may move only where the sign-in routes are listed as an `expressive` area in `DESIGN.md`'s `## Profile`; elsewhere it holds one still frame, and under reduced motion always does (the motion guide's ambient class). Sign-in and sign-up land on home.

→ On the web, password managers and phone inputs: `reference/web/patterns/forms-and-onboarding.md`.

### Sign-in errors don't say which half was wrong

**A failed sign-in is one form-level line — "Wrong email or password" — never a field error that tells an attacker which half was right.**

The form-level line keeps both fields as typed, so the reader fixes the half they got wrong.

### The art panel is part of the page

**Where a product keeps art, it is one opaque panel set into the page — inset by the gutter, at the container radius, with no shadow — pinned to its own theme, with nothing frosted over it.**

The panel is part of the page, not above it, so it takes no elevation. Art drawn for one ground looks wrong on the other, so the panel pins a theme and reads the same in both. Frost over art that moves smears, and frost over still art earns little on a working screen (`depth.translucency-is-earned`). What fills it is the sign-in art choice. Init recommends the generated art, since a photograph or a soft gradient wash reads dated beside it; it is still a choice, never a fix.

### Setup is one path

*Was patterns law 20.*

**First-time setup is one list of what to set up, the required apart from the helpful, never two parallel systems, and once it's done it leaves the navigation.**

Two setup sections side by side — a checklist here, a tour there — make the reader wonder which is real and finish neither. One list, as a checklist with one action per row, opening with the step the reader just finished already ticked.

### Never trap the reader in setup

**Every setup step can be skipped or left for later, and after a skip the product says what's left in a quiet place and offers Resume.**

A setup that can't be left is a wall in front of the product. What's left sits in the attention list or a quiet "Finish setting up" card, never a banner (`patterns.interrupt-by-urgency`).

### Ask only what's needed at entry

**Entry asks only what the product can't work without — the account, then the organisation, then the team — and slow work such as reading documents or verifying details happens after the reader is in, in a getting-started checklist.**

Every question before the first screen is a reason to leave. A sign-up of several steps names all of them up front (`patterns.flow-shows-the-end`); the rest is asked in context, when it's needed (`patterns.input-is-forgiving`).

### Create from a name, then set up inside

*Was patterns law 8, in part.*

**Creating an object asks one question — its name, or the one choice that routes it — and opens a getting-started page inside the object's own frame, in short steps that can be skipped, are saved one by one and reopen where the reader stopped.**

A "New" button that opens a form of six fields makes the most frequent action the slowest (`patterns.few-choices-up-front`). A launcher asks the one question that routes the result — which project, or a personal note — and defaults everything else, editable afterwards. A quick name asks in a modal; the setup lives in the object.

### A flow shows where the reader is

*Was patterns law 17, in part.*

**A flow of several steps shows "Step 2 of 3" or a short list of named steps, the current one marked and earlier ones ticked and revisitable; a single screen takes no counter, and a counter never changes length mid-flow unannounced.**

If a branch adds steps, show the new count when the branch is chosen. The flow's width is `layout.fill-the-container`'s, and each step's edges `layout.one-set-of-edges`'s.

### On a setup step, Back is at the top

**On a setup step, Back sits at the top, and the footer holds only Skip and the primary.**

The footer is where the eye finishes the step, so it holds the two ways forward; going back is a different intent, and a third button among them is one more to read before acting (`layout.actions-sit-where-the-eye-is`).

### A finished step offers Next, and the end is a screen

**When a step completes, the way forward is a Next button, not only Back, and the flow ends on a screen that names what happened in the product's nouns, shows the result and offers the next action.**

"Riverside project created", the project itself, and "Invite your team": an end is a screen, not a toast that leaves the reader on the last form (`patterns.flow-shows-the-end`). What's left reads as a checklist with one action per row.

## Checklist

- [ ] The deciding field is first and full width; dependent fields appear in place.
- [ ] Label above, hint below, the error in the hint's place; validate on leave and submit.
- [ ] Nested groups step down; headings never sit beside their fields.
- [ ] Help text is reading copy at the reading measure.
- [ ] A whole-form failure is one line above the button; fields keep their input.
- [ ] Three button tiers; one primary per form, reading its verb.
- [ ] In a pair outside a dialog, the primary sits last, at the end.
- [ ] Submit sits at the end of the fields; no sticky footer unless recorded.
- [ ] Every field in the chosen style; selects, pickers and menus are the system's own.
- [ ] Inputs are sized to the job.
- [ ] Input is normalised, never rejected for format.
- [ ] Sign-in is a form with nothing else, on the sign-in surface; art only from a wide breakpoint.
- [ ] Sign-in errors are form-level and don't say which half was wrong.
- [ ] The art panel is opaque, inset, theme-pinned, with nothing frosted over it.
- [ ] Setup is one list, required apart from helpful.
- [ ] Every setup step can be skipped; what's left is offered quietly with Resume.
- [ ] Entry asks only what's needed; slow work happens after landing.
- [ ] Creating asks for a name, then sets up inside the object.
- [ ] Flows show position; one width per flow; counters never jump unannounced.
- [ ] On setup steps Back is at the top; the footer holds Skip and the primary.
- [ ] Finished steps offer Next; the end is a designed screen.
