# Decisions

A pass that has to make a design decision shouldn't read every guide to find out who has a say. This index lists the decisions an agent meets most often, and for each one names the place in the rulebook that decides it. Read that owner first, and only that; every other mention of the decision in the rulebook is a pointer to it (`system/layers.md`).

Each row has three cells:

- **Decision** is the question as a pass meets it.
- **Owner** is the one place that decides it, written so `<keyline>/scripts/decisions.mjs` can check it exists. A law is its id in backticks. A dial or Chosen once row is `dial: <domain> "<start of the row's first cell>"`, read in that domain's `## Dials`. A pattern rule is `rule: <pattern file> "<start of its heading>"`, read in `domains/patterns/<file>.md`. Where a row names two or three, each decides a different part: usually the law sets the relation, the dial its value, and the rule how one kind of screen applies it.
- **Then** is what else the pass needs, if anything.

A decision missing from the index is found through the guides as before. When two places seem to answer it differently, the owner named here wins, and the clash is reported.

## Navigation and shell

| Decision | Owner | Then |
|---|---|---|
| How is the current nav item marked, and does hover move it? | `color.one-current-item`, dial: color "Current location", dial: motion "Hover indicator in a group" | The mark stays put; hover marks only the hovered item. |
| How big and what colour is a count beside a nav item? | `type.marks-match-their-text`, dial: color "Counts in navigation", rule: shell "Sidebar rows are dense" | A zero count is hidden; a collapsed rail shows a dot. |
| What happens when a sidebar name is too long for one line? | `type.cut-text-reads-in-full`, dial: type "Cut text", rule: shell "Sidebar rows are dense" | One-line shell slots never wrap: ellipsis, unless the fade is recorded. |
| How is the current tab in a page's tab row marked? | rule: shell "Page tabs are text on one hairline", dial: type "Weight on the current item" | The underline is in `text.primary` (`color.one-current-item`). |
| Sidebar, or a top bar with a column per object? | rule: shell "Pick the shell from the object model", dial: patterns "Shell" | Improving one screen keeps the existing navigation surface. |
| What does a workspace or object switcher list show? | rule: shell "The switcher is a plain list" | Deleting happens where the object is managed. |
| Where do administration, theme and account settings live? | rule: shell "Administration and theme live in the account menu" | — |
| Which way does the account menu open? | rule: shell "The account menu opens away from its edge" | — |
| Is each crumb in a breadcrumb a link? | rule: shell "Every crumb is a link" | The current crumb is marked current; web: `reference/web/patterns/shell.md`. |
| How big is the title in the header bar? | dial: patterns "Header-bar title" | Never above 24px unless recorded; it is chrome, so rank starts below. |
| How is a shortcut shown in a menu item? | rule: shell "One shortcut map" | Quiet text at the row's end, never key caps. |
| How is unread marked on the notification bell? | dial: patterns "Unread mark", rule: states-and-notifications "Status that doesn't block" | Red only when something behind it is critical. |

## Type and hierarchy

| Decision | Owner | Then |
|---|---|---|
| What size do body and interface text take? | `type.sizes-belong-to-roles`, dial: type "type.body size", dial: type "type.ui size" | Readable floor dial; a new size only for a role that needs it. |
| How large is a page title against headings and body? | `type.size-follows-rank`, dial: type "Ceiling" | Under a header bar, rank starts at the content's first heading. |
| Which weights do headings, labels and body take? | `type.every-weight-has-a-job`, dial: type "Weights" | A third weight needs a job recorded in `DESIGN.md`. |
| Does the current item's label also take a heavier weight? | dial: type "Weight on the current item" | Only while weight carries no other state. |
| How large may stat figures under the page title be? | `type.size-follows-rank` | Never above the page's top heading, nor above `type.title`. |
| What size and stroke does an icon beside a label take? | `type.marks-match-their-text`, dial: type "Icon beside text", dial: type "Icon stroke" | Filled twin when current: type dial "Icon state". |
| What line height does body and reading text take? | `type.registers-stay-apart`, dial: type "Leading, reading" | Headings and interface text: the other type Leading rows. |

## Colour and state

| Decision | Owner | Then |
|---|---|---|
| Should brand colour already on navigation change during a polish pass? | `color.keep-the-brand` | Only a law the change names removes it; re-pick the shade first. |
| What may the accent colour be spent on? | `color.one-hue-acts`, dial: color "What the accent does" | Links: colour dial "Link colour". |
| What colour are an invalid field's edge, message and glyph? | `color.status-hues-mean-status` | Where they sit: forms "Label above, hint below". |
| Is a status a pill, text or glyph, and in which hue? | `color.status-hues-mean-status`, dial: color "Status marker", rule: lists-and-tables "A state inside a dense row" | Resolved states: colour dial "Completed states". |
| What happens when a row of tags is wider than its card? | rule: lists-and-tables "A row of tags shows what fits" | — |
| When is a table row dense? | rule: lists-and-tables "A state inside a dense row" | At or under the table row dial's height, in a list of many rows. |
| Which colour tier does an icon beside text take? | `color.text-tiers-are-text-tokens` | Its label's tier or one below; hover moves both together. |
| How does a disabled control differ from an empty value? | `color.disabled-means-unavailable`, dial: color "Disabled control" | Empty is plain text, never the disabled look. |

## Space and alignment

| Decision | Owner | Then |
|---|---|---|
| How wide does running text run? | `layout.one-reading-measure`, dial: layout "measure.reading" | Help text, onboarding and empty-state copy in a product too. |
| How far is a heading from its content, versus between sections? | `layout.space-groups`, dial: layout "Heading pair:", dial: layout "space.tight / space.group" | Under a peer divider, `space.section` replaces the pair's above value. |
| What divides peer sections of a page? | `layout.sections-show-their-boundaries`, dial: layout "Page ground", dial: layout "Section divider values" | An existing design's divider stays. |
| Where do breakpoints go, and what do they measure? | `layout.regions-respond-to-their-own-space`, dial: layout "Breakpoints" | Name each breakpoint for what changes there. |

## Corners, lines and surfaces

| Decision | Owner | Then |
|---|---|---|
| What radius does each size of element take? | `layout.one-corner-character`, dial: layout "Radius ladder", dial: layout "Corner shape" | An existing design's radii are the floor. |
| What radius does a corner nested inside another take? | `layout.one-corner-character` | Inset at or past the outer radius: not concentric, use the ladder. |
| How heavy are row dividers against a table's outer frame? | `layout.lines-weigh-by-job`, dial: layout "Line weight" | Frame and dividers are one drawing; existing weights stay. |
| Card, panel or plain sections for groups that save together? | `layout.sections-show-their-boundaries`, dial: depth "Section panel framing" | The panel is flat, and boxes nothing inside it. |
| Does one object get a card of its own? | `depth.card-is-one-object` | Whether a region gets a surface at all: `layout.sections-show-their-boundaries`. |
| How is a shadow built, and how strong is it? | `depth.shadow-is-one-light`, dial: depth "Floating shadow", dial: depth "Shadow layers on floating" | Every surface above flat also needs an edge: `depth.edge-says-where-it-ends`. |
| Which elevation does a menu or popover take? | `depth.level-follows-behaviour`, dial: depth "Elevation levels" | Floating: inset from every window edge (`depth.floating-layers-stand-apart`). |
| Is a menu, popover or sticky top bar translucent? | `depth.translucency-is-earned`, dial: depth "Translucency" | Tier: depth dial "Translucent tiers"; every material keeps an opaque path. |
| What text may sit on a translucent surface? | `depth.translucency-keeps-contrast` | Measure with `contrast.mjs --over` against the worst backdrop. |
| Which layer sits above which? | `layout.layers-order-by-permanence`, dial: layout "Layer ladder" | A dismiss catcher sits directly below what it dismisses. |

## Controls and forms

| Decision | Owner | Then |
|---|---|---|
| What height and fill do controls side by side share? | `layout.controls-in-a-row-match`, dial: layout "Control height" | Radius: `layout.one-corner-character`; an existing control height wins. |
| How is a view toggle drawn beside search and filters? | rule: filters-and-toolbars "A view toggle is icons with tooltips" | It takes the field choice's fill or edge. |
| How is the selected segment of a segmented control marked? | dial: patterns "Selected segment" | — |
| Where does a form's submit button sit? | rule: forms-and-onboarding "Submit sits at the end" | A sticky footer only as a recorded choice. |
| How is a secondary button drawn? | rule: forms-and-onboarding "Three button tiers", dial: patterns "Secondary button" | Any primary finish: depth dial "Primary button finish". |
| In a button pair, which side does the primary take? | rule: forms-and-onboarding "In a pair, the primary comes last" | — |
| Bordered field or grey well? | dial: patterns "Field" | Selects and pickers are the system's own components. |
| Where do a field's label, hint and error sit? | rule: forms-and-onboarding "Label above, hint below" | Validate on leave and submit; clear the error when the value changes. |
| How is a sign-in page laid out? | rule: forms-and-onboarding "A sign-in screen is a form", dial: patterns "Sign-in surface", dial: patterns "Sign-in column width" | Art panel: patterns dial "Sign-in art". |
| How big is a control's hit area? | `layout.targets-fit-the-pointer`, dial: layout "target.min", dial: layout "Touch target spacing" | Grow the hit area round the drawing, never the drawing. |

## Lists, tables and dashboards

| Decision | Owner | Then |
|---|---|---|
| Which header style do the product's tables take? | rule: lists-and-tables "One table style", dial: patterns "Table header style" | Row height and paging: the patterns table dials. |
| What changes on a table row's hover, and what mustn't? | dial: motion "Hover indicator in a group", `motion.hover-keeps-layout`, dial: motion "Hover timing on a row" | The fill hangs past the text: `layout.fills-hang-past-the-text`. |
| How does a filter show what it's filtering? | rule: filters-and-toolbars "A filter shows its value", dial: patterns "Filter controls" | Active filters show as removable chips under the toolbar. |
| How are stat figures on a dashboard laid out? | `layout.content-on-the-page`, rule: dashboards "Figures over a table filter it" | Size cap: `type.size-follows-rank`. |
| What does a home page open on? | rule: dashboards "It opens on the reader's turn", dial: patterns "Dashboard shape" | — |
| How are a chart's series coloured? | rule: dashboards "The primary series takes the brand" | Ordered and sequential palettes: `domains/color/status-and-exceptions.md`. |
| Does a colour-coded chart or calendar need a legend? | `color.encoding-has-a-key` | Marks that carry their own label need none. |
| How is today marked on a timeline or calendar? | rule: timelines-and-calendars "Today is drawn in ink" | A filled today column only as a recorded exception. |

## Motion and hover

| Decision | Owner | Then |
|---|---|---|
| Which duration tier does an animation take? | `motion.duration-follows-area` | Values: the motion `duration.*` dial rows. |
| How fast does a menu or popover open and close? | dial: motion "duration.popover", `motion.exits-get-out-of-the-way`, dial: motion "Exit duration" | — |
| Which easing curve does a transition use? | `motion.one-curve-no-overshoot`, dial: motion "ease.standard", dial: motion "ease.colour" | Anything grabbed or re-targeted springs: `motion.retargets-from-where-it-is`. |
| Does a card lift on hover, and how does it leave? | dial: motion "Card hover", `motion.hover-fades-both-ways`, dial: motion "Hover timing on a card" | — |
| When is hover drawn, and how does touch reach it? | `motion.hover-reaches-every-input`, dial: motion "Hover close grace" | Delay the close, never the open. |
| What does an animation do under reduced motion? | `motion.reduced-motion-substitutes` | Content hidden until it animates still resolves visible: `motion.never-owns-visibility`. |
| Do page transitions animate? | `motion.never-waits`, dial: motion "Page transition" | Press feedback: motion dial "Press feedback". |

## Feedback, messages and copy

| Decision | Owner | Then |
|---|---|---|
| What does an empty list of the reader's own data show? | rule: states-and-notifications "An empty state offers the first action", dial: patterns "Empty-state copy", dial: patterns "Empty-state glyph" | Owner-curated collections disappear instead: `layout.deliberate-at-every-count`. |
| What does a list show while it loads? | rule: states-and-notifications "A wait looks like what's coming", dial: patterns "Waits" | Whether the skeleton moves: motion dial "Skeleton shimmer". |
| Does a finished action get a toast? | `patterns.interrupt-by-urgency`, dial: patterns "Toasts" | A change the reader watched, still in view, needs no note. |
| Where does a toast sit, and how long does it stay? | dial: patterns "Toast position", dial: patterns "Toast dismiss" | Enters at `duration.popover`, on `z.toast`; wording: states "A toast says what happened". |
| How does a toast leave? | dial: motion "Exit duration" | The menu-or-popover value. |
| What delay and placement does a tooltip take? | rule: copy "A tooltip says what a text button would" | The platform's defaults; the one exception to never delaying an open. |
| How is an error message worded? | rule: copy "An error says how to fix it" | A whole form's failure: forms "A form's failure is one line". |
| How long is a button label, and in what case? | `patterns.labels-name-the-action`, dial: patterns "Label length" | Capitals as a style are the type dial "Label case". |

## Agents

| Decision | Owner | Then |
|---|---|---|
| What marks the agent's surfaces, and what else may wear it? | `depth.agent-has-one-material`, dial: depth "Agent material" | Live work on top of it: agents "AI at work has one gradient". |
| How is AI-made content marked outside the agent's surfaces? | rule: agents-and-drafting "One AI mark, only on AI output" | — |
| How are an agent's tool calls shown? | `patterns.agent-shows-its-work`, rule: agents-and-drafting "Each tool call is a card", dial: patterns "Agent steps" | — |
| Where does an agent ask for approval? | rule: agents-and-drafting "Approval is asked inline" | — |

## Dialogs and destructive

| Decision | Owner | Then |
|---|---|---|
| Where is an object deleted from? | rule: dialogs-and-destructive "Destructive actions live where the object is managed" | Never from a switcher or beside the most-used action. |
| Where and how does a destructive menu item appear? | rule: dialogs-and-destructive "Destructive items come last", rule: dialogs-and-destructive "A destructive row is a danger ground" | — |
| How does a settings page's delete section look? | rule: dialogs-and-destructive "A danger zone carries its colour" | — |
| How much proof does a destructive action ask for? | `patterns.confirmation-states-the-loss`, rule: dialogs-and-destructive "Proof grows with what is lost", dial: patterns "Undo window" | Large deletes: dialogs "One type-to-confirm component". |
| What does a confirmation dialog say? | rule: dialogs-and-destructive "A confirmation names the thing and the loss" | It is the system's one dialog, danger only on the action. |
| Dialog closes: where does focus go, and what does the scrim do? | `depth.scrim-means-modal`, dial: motion "Exit duration" | Scrim strength: depth dial "Scrim opacity". |

## Theming, accessibility and consistency

| Decision | Owner | Then |
|---|---|---|
| In dark mode, how do raised surfaces step, and are colours inverted? | `depth.tone-follows-level`, dial: depth "Dark surface lift per level", `color.themes-are-re-picked` | Page lightness: colour dial "Dark surface.page lightness". |
| How does the reader choose light or dark? | `color.theme-is-one-switch`, dial: color "Theme control" | — |
| What contrast does each text tier need? | `color.contrast-holds-on-the-worst-ground`, dial: color "Text tiers", dial: color "Minimum step between adjacent tiers" | Measure with `contrast.mjs --ladder` on each tier's worst surface. |
| How is the focus ring drawn? | `color.focus-is-findable` | On the web: `reference/web/color/signals.md`. |
| A change is asked for one element: where else does it apply? | `patterns.one-role-one-style` | If "lighter" could mean weight or colour, ask once (`system/iteration.md`). |
