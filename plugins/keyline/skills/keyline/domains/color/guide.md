# Colour and Theming

A near-monochrome reading site, a dense product with a full status palette and a brand page spending colour broadly differ in how much colour they spend, not in how it is organised: **a colour token encodes a job, not a lightness.** `border.default` is not "a bit darker than the hover surface", it is *the colour an edge is*. Indexed by intent, picking a colour means naming a role, a reviewer can catch a mistake in the diff, and a second theme is a re-tint of the same names rather than a second palette.

The laws hold under every preset; the dials move how much colour is spent, and where.

## Before you start

Reads `DESIGN.md` `## Colour`.

## Laws

### `color.tokens-name-jobs` A token is named for its job, not its lightness

*Was colour law 1.*

**Every colour in the interface is a token, and every token answers one question — "what colour is a border?", "what colour is a pressed surface?" — never a position on a lightness scale.**

Indexed by lightness (`gray-100` lightest, `gray-900` darkest), every pick is a judgement — "a border, so… 300? 400?" — and six months later there are four border greys. Indexed by intent, the question has one answer, and a border at the pressed-surface step is visibly wrong in review. Brand hues too: `indigo-50` to `indigo-900` must still say which step is `accent`, `accent` hovered and `surface.selected`; `indigo-600` on one button and `indigo-700` on the next means the ramp does no work. Map steps to roles; components reference the roles.

- **Intent can beat monotonicity.** A border sits *beside* content and must stay quieter than a pressed surface, which sits *under* it, so in light the border step may legitimately be lighter than the pressed one; the Glass preset does exactly this (`glass/color/guide.md`).
- **"I need something between two steps" is a misdiagnosis.** The element has a different job from the one assumed; if no role fits, it's a new role, named and recorded — not an inline value.

The allowed literals:

- **Illustration.** Colours inside an image, artwork, or a product mock or diagram presented as an image. Text in it that a reader is meant to read still clears the text floor against what is behind it.
- **Third-party marks.** Logos and provider marks keep their own colours. They are marks, not interface hues, and count against neither the one accent nor the exceptions (`color.every-hue-has-a-job`).
- **Multi-layer values** — a gradient, a shadow stack — built once as one shared constant (`color.theme-is-one-switch`).

→ Mapping an existing numbered ramp onto roles: `domains/color/deriving-a-ramp.md`. On the web: `reference/web/color/tokens.md`.

### `color.text-tiers-are-text-tokens` Text tiers are their own tokens, never border steps

*Was colour law 2.*

**A text colour is picked for text contrast, never a mid-ramp step borrowed from the border and fill range, and an icon takes its label's tier or the one below it.**

Text and lines answer to different floors (`color.contrast-holds-on-the-worst-ground`), and one value rarely serves both, least in a *light* theme, where mid steps are light tints on white: a timestamp borrowing a border-hover step can sit at 1.66:1.

Dark mode hides this — the same indices sit far lighter on near-black, so every mid step passes, and a system reviewed in dark ships a light theme whose body copy fails. So `text.primary`, `text.secondary`, `text.tertiary` and any tiers between are separate tokens. Icons take their label's tier or one below — an icon has more visual mass than text at the same value — and the two move together on hover (how hover moves is the motion guide's). Decorative marks with no text (bullets, dots, inactive rail markers) are `mark`, stay on the ramp and aren't held to text contrast; kept faint, a list doesn't read as a column of dark dots. An icon's size beside its text is `type.marks-match-their-text`.

### `color.contrast-holds-on-the-worst-ground` Contrast holds on the worst ground, measured

*Was colour law 3, and the contrast halves of colour laws 2 and 8.*

**Every text tier clears the text floor, and every edge, icon or mark a reader needs clears the non-text floor, each against the worst ground it lands on in each theme; each tier sits measurably below the one above, and every pair is measured, never estimated, and recorded.**

The floors are WCAG's: 4.5:1 for text, 3:1 for anything a reader must see to use the interface — an input's edge, or a field drawn as a fill well against its surface, an icon that is the only label, a status glyph, a family mark, a chart series. A decorative edge needs only to be visible.

- **Computed, not estimated.** Use `<keyline>/scripts/contrast.mjs` (`--ladder <surface> <tier> <tier> …`, top tier first), which composites translucent colours first — the number the reader sees. Where the surface itself is translucent, `--over <backdrop>` composites it over the backdrop before the text is measured; text on a translucent surface is `depth.translucency-keeps-contrast`.
- **The worst ground, not the page.** Tertiary text may pass on `surface.page` and fail on `surface.hover`, `surface.subtle` or `surface.selected`; measure on the surface leaving least contrast — the darkest in light, the lightest in dark. A mark the reader needs is measured on every ground it sits on — panel, frame, hover row, selected row — in each theme: area colours shared across themes fell to 1.8:1 on a light frame. A surface shown only for a moment, a press, may be left out of the lowest tier's check only by a recorded decision.
- **Strictly descending, with a step you can see.** Above the floor the tiers crowd into a narrow band, and it's easy to pass WCAG and lose the hierarchy — tiers at 5.1 and 4.9 are one tier with two names. `--ladder` flags a tier not below the one above; the minimum size of the step is a dial. Drop an unused middle tier, never the floor.
- **Every pair, in both themes, recorded.** Each text-or-mark-on-fill pair is a measurement of its own: `text.on-accent` on `accent`, `accent.ink` on its tint, each status foreground on its tint, a field's identifying cue on its surface. Brand text and brand fill are measured as separate colours (`color.themes-are-re-picked`, Accents). The ratios go in `DESIGN.md`, and are re-measured when a value changes.

→ The contrast formula, tier targets and solving a tier: `domains/color/deriving-a-ramp.md`.

### `color.translucent-over-the-unknown` Lines and washes over an unknown backdrop are translucent

*Was colour law 4.*

**A border, divider, hairline or wash that can sit over anything but a known opaque surface takes a translucent value, and that translucent set inverts between themes.**

A solid border on a translucent panel ignores what's behind it, and over a photograph or a scrolled page reads as a frame pasted on top; a translucent one — "a little more contrast than whatever is here" — stays right over anything. That is black at low alpha in light and *white* in dark, because a dark-mode edge is lighter than its surface and a black overlay would disappear. Built once, with the same role names in both themes, it needs no per-component theme branching.

`border.layered` is the canonical role; project roles under it are fine. Which surfaces need such an edge is the depth guide's (`depth.edge-says-where-it-ends`), and its weight is the layout guide's (`layout.lines-weigh-by-job`); this law sets its colour. Translucent material tints are colours too, and live here as values that change with a preference (`color.theme-is-one-switch`); blur, edge, shadow and fallback surface belong to the depth guide. The starting values are the translucent set dial.

### `color.focus-is-findable` Focus is findable on every surface

*Was colour law 5.*

**The focus colour clears the non-text floor against every surface it can land on, is drawn with a gap of page colour between it and the element, and nothing it sits next to shares it.**

The ring shows for keyboard focus, not for a click — except a skip link, which appears on keyboard focus whatever the heuristics say. The gap makes the ring an object, not a border, and the ring is drawn so it survives the platform's high-contrast mode. A ring removed with nothing in its place is a bug under every preset.

Focus may share a token with `accent` but may not sit beside it: an accent ring round an accent button on an accent-tinted row is invisible exactly where it's needed. If the accent is everywhere, the ring gets a different colour or a double ring (page-colour inner, focus-colour outer). Status hues keep out of the focus hue for the same reason. A dark band on a light-only page re-declares `focus` like its surfaces (`domains/color/theming-mechanics.md`, Theme islands).

→ On the web: `reference/web/color/signals.md`.

### `color.state-not-colour-alone` Colour never carries a state alone

*Was colour law 6.*

**Every state or status shown in colour is also carried by something that survives without colour — an icon, a word, a weight, a rule, a marker, a fill or a position — and a step between text tiers is never that carrier.**

About one man in twelve has some colour-vision deficiency, and every reader loses hue in sunlight, greyscale screenshots, cheap projectors; a red border as the only sign of an error tells them nothing. Status is an icon plus a sentence, with colour reinforcing both: **shape carries the state, colour confirms it.** A status glyph whose shape moves with the work, a ring that fills until it is a check, reads in greyscale; so do priority bars. A link set in text colour is underlined, because colour isn't carrying it.

The case people miss is state *within* a neutral system: once every tier clears the floor only two or three greys are readable, too close to mean "selected" or "current", so an item marked only by being one tier darker needs a rule, a marker, a fill or a weight as well. **Titles stay in ink** (`type.size-follows-rank`): never grey a title, or a whole region, to say read, done, archived or inactive; the state rides on a weight, a dot or a glyph.

→ The carrier for each signal: `domains/color/status-and-exceptions.md`. On the web, including the platform's high-contrast mode, which drops a state carried only by a tint: `reference/web/color/signals.md`.

### `color.encoding-has-a-key` Colour that encodes has a key

*New.*

**Wherever colour stands for a category, the reader can learn the code where they meet it — a legend naming each swatch, or the label on the mark itself — and a coloured badge says what it means on hover, on focus and on tap.**

A colour-coded chart, calendar or board with no key asks the reader to guess, and the guess is remembered wrong. A key is a swatch and a name, set where the coloured marks are; marks that carry their own label need none. A badge is a code too: its definition travels with it, and reaches keyboard and touch readers as well as the mouse, as cut text does (`type.cut-text-reads-in-full`). Past the number of hues a reader can match against a key, the tail is grouped, not given more colours.

### `color.every-hue-has-a-job` Every hue has a job

*Was colour law 7.*

**Every hue spends on a job written down — action, status, what a record is, where it lives, who it is, the figure that reports a problem — and any spend beyond the accent and the status palette is named for what it's for, with a reason that can't spread, and colours only its mark.**

Colour is attention, spent because of what the element *is*, never as decoration. "It's important", "it's new" or "it's the brand colour" can spread, and becomes a palette within two components, because every author thinks their element qualifies; a reason naming a category of one can't. Record each spend as `exception.<what-it's-for>` in `DESIGN.md`, a family as `exception.<question>.<member>`, with its reason; how many a system holds is a dial. Before adding a hue, ask whether weight, position and space can do the job. Most can.

**"Too grey" is answered with jobs, not decoration**: one hue family per question the reader can't answer at a glance — what is it, how is it doing, where does it live, who — and no hue crosses into another's job. A family or exception colours its mark — the glyph, the tag, the edge, the avatar — and the words beside it stay in ink; a status's own words are the one place a hue sets text (`color.status-hues-mean-status`). Code takes syntax highlighting under every preset, counted against no limit.

Headings stay in the text colour; the one heading with a hue job, a danger zone's, is `domains/patterns/dialogs-and-destructive.md`'s.

→ The exception test, containment and counting, hue families and their marks, chart palettes: `domains/color/status-and-exceptions.md`.

### `color.keep-the-brand` Colour the design already has stays

*Was colour law 7.*

**When improving an existing interface, its brand colour stays wherever it does a job, and comes out only where it breaks a law the change names — and even then the shade is re-picked before the colour is taken away.**

The selected nav item, the primary data series, a progress or usage bar, a brand mark, the gradient every avatar shares: each is the owner's decision and part of how the product is recognised, and turning it grey is a regression no law asks for. What can take colour out is a law: text under its floor, a second hue competing with the primary action, colour carrying a state on its own, body text dyed for emphasis. Even then the first fix is the shade — re-pick it until it passes. The dials describe a new system: muting the brand for calm, greyscale checkboxes or solid-only fills are choices offered on a plan, never fixes to an existing design that already chose otherwise.

### `color.one-hue-acts` One hue acts

*Was colour law 7.*

**Within one view, action, selection and "your turn" share one hue, which marks one action at a time, and nothing that only shows the way takes it.**

This binds a new system. In an existing design, navigation the owner already drew in the brand colour is `color.keep-the-brand`'s.

A second highlight hue beside the first splits one meaning in two; whatever wanted it goes to a status pair, a neutral marker or weight. A solid accent "your turn" pill is the view's one accent action, so a button beside it goes neutral. Wayfinding stays neutral — navigation and section links in the text colour, "today" on a timeline drawn in ink — because dyed in the accent it competes with the action, the selection and the turn; only a link inside content, which must be found in a sentence, may take the accent (the link colour dial). Two things in navigation are not wayfinding. The current item is selection — where the reader is, not a way to go — so it may take the hue as a tint (the current location dial), while the rest of the navigation, at rest, stays neutral. A count is "your turn" — work waiting for the reader there — which is why it may take the accent's ink (the counts in navigation dial). The ring that shares the hue is `color.focus-is-findable`.

### `color.one-current-item` One current item, marked by more than text colour

*Was colour law 7.*

**Each set of places shows one current item, marked by more than a change of text colour, and the mark stays on the current item: it never follows the pointer.**

Where the reader *is* has to be found at a glance, and a step between greys can't carry it (`color.state-not-colour-alone`). The mark names a place, not an action: where it uses the accent it is a tint, never the solid fill, so the current item and the primary button never read as two calls to act. Its label clears the text floor on the mark in each theme; deepen the ink, not the tint, until it does.

**This is the one definition of current.** How it is marked is the current location dial; type's weight on the current item dial decides whether the label also steps up in weight, as part of that one mark; weight is never a separate signal for hover or anything else. The item under the pointer takes the hover treatment, a wash or a gliding indicator (the motion guide's hover indicator dial), which marks the hovered item and never the current one. Colour supplies only the hover tokens. A page's current tab is a current item like any other: its weight is type's weight on the current item dial, and its underline the shell pattern's (`domains/patterns/shell.md`), in `text.primary`.

→ On the web, announcing it: `reference/web/color/signals.md`.

### `color.status-hues-mean-status` A status hue means one state, everywhere

*Was colour laws 6 and 7.*

**Each status hue stands for one meaning to the reader — bad news, needs attention, good news, information — the same on every surface of the product, and is spent on nothing but that status.**

- **The meaning, not the word.** A state takes the hue of what it means to the person reading: a rival's "strong" is bad news, so it is red; "no issues" is good news, whatever word the data uses.
- **An issue's life.** Open is its severity's hue. Acknowledged still needs attention, so it takes warning: someone has seen it, nobody has fixed it. Resolved is good news, so success, or neutral under the completed states dial where resolving isn't the news.
- **One system.** A status has one hue and one marker on every surface — the calendar, the home page, the table, the notification; two reds for "overdue" are two systems (`patterns.one-role-one-style`).
- **Nothing but status.** Not a kind, a place, a chart series, a plain count, nor a state that is merely live: a live or recording state borrows nothing from danger. A finished state goes neutral unless done is the news (the completed states dial).
- **Errors are drawn in danger.** The invalid field's edge, its message and its glyph take the danger foreground, never ink; the message and glyph carry the error (`color.state-not-colour-alone`) and the hue confirms it. The message is the status's own words, one short line tied to its field, which is why it takes the hue where a banner's body does not. A banner's icon and lead word take the foreground; its body stays in ink, and the lowest tier used on the tint is re-measured there.
- **Figures take a hue only while they report.** Overdue or failed in danger, due soon in warning, done in success where the preset colours done; plain counts stay in ink, and so does every zero — "0 overdue" in red is an alarm with nothing behind it. In a line of figures, the one that reports the problem takes its hue and the lifted weight (`type.every-weight-has-a-job`), and its label names what it counts. One colour per figure.
- **Severity stays calm.** The most severe status is still a mark, a word and a tint: never a full-bleed red ground, a flashing element or an alarm sound. Severity reads by position and wording.

A status palette is a set of **pairs** — a foreground at the text floor on the page, on its own tint and on any surface a status sits on, and a tint that reads as a surface, not a highlighter — re-picked per theme. The product shows status through one marker style (the status marker, chosen once).

→ Pairs with a worked set, the four hues, done states, markers: `domains/color/status-and-exceptions.md`.

### `color.disabled-means-unavailable` Disabled means unavailable

*New.*

**The disabled look says only that a control can't be used right now, never that there is nothing here: an empty value or an absent option is plain text.**

Readers learn the disabled look as "not yet", and go looking for what would unlock it; a dimmed "None", a greyed empty field or a faded "No items" reads as a locked control. Disabled text is exempt from the contrast floor, which is exactly why nothing a reader needs may wear it; how far it drops is the disabled control dial. A disabled control is carried by more than its lowered contrast: it takes no hover or pointer response, and the platform's disabled state, so assistive technology announces it.

→ On the web: `reference/web/color/signals.md`.

### `color.themes-are-re-picked` A theme is a re-pick, not a reuse

*Was colour law 8.*

**Every coloured value — accent, focus, status pair, exception, each hue in a family, every stop of every gradient — is chosen afresh for each theme and measured there.**

- **Accents.** A hue at the text floor on white has far less on near-black; reused, it dims the ring and links. Re-pick its lightness (usually trimming chroma) and re-check `text.on-accent`, which often flips from light to dark. A dark fill that keeps white text is too dark to be text on the dark page; no one value is both, so dark adds a lighter `accent.ink` for links, icons and brand text.
- **Marks.** Every family and series colour is re-picked and re-measured on each theme's grounds (`color.contrast-holds-on-the-worst-ground`).
- **Gradients move every stop.** The darkest stop can sit a few points above a dark page and vanish down half its length; lightening only that stop compresses the ramp until it isn't one gradient. Move every stop by roughly the same amount.
- **Near-black, not black.** The dark page sits a little above pure black: pure black gives shadows nothing to sit on and glares against light text. Light `text.primary` is near-black too: pure black on white halates at small sizes.
- **Raised surfaces** step as `depth.tone-follows-level` says. Dark fills are tinted, not darkened, so they don't punch a hole in the page.
- **Not a mechanical inversion,** which puts every gap in the wrong place. Space each theme's surfaces by contrast against *its own* page, so hover and pressed read as the same steps in both, with a large jump between the last edge step and the lowest text tier.

→ Deriving each theme: `domains/color/deriving-a-ramp.md`.

### `color.theme-is-one-switch` One switch sets the theme, before the first frame

*Was colour laws 9 and 10.*

**Where the reader can choose a theme, their choice is the one source of truth and is in place before the first frame; every value that changes with the theme or a reader's preference is one token whose value changes, never a copy per component.**

A theme control and the operating system's setting are two sources of truth, and once a reader has chosen, the system shouldn't win; its setting may seed the first visit, not be the switch. Without a control it is the only source, and fine. A frame drawn in the wrong theme and then corrected — the white flash on a dark-mode load — is the most noticeable bug a themed product has. The platform's own controls — scrollbars, form controls, pickers — follow the theme too, or they stay light on a dark page.

A value that changes with the theme, with reduced transparency or with a request for more contrast is a token the theme or preference re-declares, so no component branches on the theme. A value that isn't one colour — a gradient, a shadow stack — is one shared constant holding each theme's form; only a change of *structure* between themes earns a variant.

→ Two states or three, theme islands, when a variant is needed: `domains/color/theming-mechanics.md`. On the web: `reference/web/color/theming.md` and `reference/web/color/tokens.md`.

## Dials

| Dial | editorial | product | expressive |
|---|---|---|---|
| Palette | Near-monochrome neutral | Near-monochrome neutral plus a status palette | Brand palette used broadly, each hue placed by rule |
| Neutral chroma (OKLCH C) | 0–0.01 | 0–0.015, toward brand hue | 0–0.03, toward brand hue |
| What the accent does | Focus, and nothing else | Primary action, focus, selection, the primary data series | Brand surfaces, action, focus, selection |
| Chromatic exceptions beyond accent and status | ≤ 1 | None by default; a hue family per question the reader can't answer at a glance (what, where, who), plus one-member exceptions — each listed | ≤ 4, each named (was colour law 7) |
| Hues that call for action | 1, the accent | 1, the accent | Brand hues, each placed by rule; one per view (was colour law 7) |
| Completed states | Uncoloured | `status.success` where completion is the news; neutral in a sequence passed through | Uncoloured, or per brand, sequences included, counted among the exceptions |
| Current location | Uncoloured: a marker, a rule or weight | `surface.selected`: the accent at 10–15% over the surface it sits on, with label and icon in `accent.ink` | As product, or per brand (was colour law 7) |
| Counts in navigation | Ink | `accent.ink`, at rest too; on the current row a count drops its own wash, so two tints never stack | As product (was colour law 7) |
| Link colour | Text colour, underlined | Text colour; `accent` only on inline links inside content. Navigation and section links stay neutral | `accent` or a brand hue, underlined in prose |
| Gradient fills | Solid fills; a gradient only as a named exception | Solid fills; a gradient only through the depth guide's button-finish and agent-material dials, `exception.ai-live`, or a named exception | Brand gradients as material, each named with its place (was colour law 7) |
| Avatars and records | Solid, never white: one brand treatment, or `exception.person.*` where people must be told apart | Solid, never white: the reader's own team in the brand hue, outside people a neutral fill, `exception.person.*` on top where people must be told apart; each project a hue from `exception.area.*`, picked from its id | As product |
| Repeated checkboxes | A light grey box with an ink tick | As editorial | As editorial, or a brand fill counted among the exceptions |
| Text tiers, `text.primary` to `text.tertiary` | 3–5; targets on the worst surface, top down: 15 · 8 · 6.5 · 5.5 · 4.6 | 3: 15 · 7.5 · 4.8 | 3–4: 15 · 8 · 6 · 4.6 |
| Minimum step between adjacent tiers (ratio of ratios) | 1.15× | 1.4× | 1.25× |
| Status palette | Only if something reports state | `danger`, `warning`, `success`, `info` — required | As needed |
| Disabled control | Label and icon in `text.disabled`, 2.5–3:1 on the control's worst surface; edge and fill drop to decorative neutrals, an accent fill included | As editorial | As editorial |
| Translucent set: layered wash, `border.layered`, hovered | Light: black at 4%, 8%, 14%. Dark: white at 5%, 10%, 16%. Tinted toward the neutral hue | As editorial | As editorial (was colour law 4) |
| Theme control | Light and dark, following the device; a toggle optional, two-state if added | Light and dark, following the device; a toggle optional, light, dark and system if added | One theme allowed; if two, following the device, a toggle optional, two-state if added |
| Dark `surface.page` lightness (OKLCH L) | 0.14–0.18 | 0.17–0.21 | 0.12–0.18 |

**Chosen once.** Good products go both ways on these, so no preset has a default: `init` asks, and `DESIGN.md` records the answer.

| Choose at init | Options | From |
|---|---|---|
| Status marker (`status.marker`) | soft pill · solid pill · coloured text with a glyph · glyph and word | |
| A brand hue that is also a status hue | the status moves (danger to a deeper, bluer red; success to a teal-green) · the brand stays, and the word, the icon and a confirmation say "destructive" | |

**Palette and neutral chroma.** Near-monochrome makes the accent and the one exception loud by default, but every state must then be carried by something other than colour (`color.state-not-colour-alone`). Tinted greys tie to the brand, but past about 0.015 chroma they read as colour, and a tinted `text.tertiary` beside a status foreground can look like a status.

**The brand hue, for a new system.** It comes from the brand; where there is no brand yet, pick it away from the danger red, so action and error never read as each other, and away from the stock teal that template-made interfaces default to, so it reads as chosen. A logo's colour supplies the hue, not the accent (`domains/color/deriving-a-ramp.md`).

**Exceptions and done.** An editorial page's content is prose, so its colour can be the one offer, and nothing on it is a task to finish. A product holds many kinds of record in many places by many people and is scanned, not read; in grey alone every row must be read to be sorted, which is usually what "too grey" means, and a product with no hue at all reads unfinished. So it starts from the status palette and adds a family, or colours done, when a question can't be answered at a glance, never because a screen looks plain. Its boards exist to show what got done, which is when done is the news (`domains/color/status-and-exceptions.md`, Done, and where the reader is).

**What the accent does.** Restricted to focus, colour *is* where the keyboard is. On primary actions it shows a working user the next step — worth it in a product, at the price of `color.focus-is-findable`'s care for the ring beside accent buttons.

**Current location.** The options, any of which keeps `color.one-current-item`: a tint of the accent with label and icon in `accent.ink` (product's default); a rule or marker beside the item; weight (type's weight on the current item dial, only while weight carries no other state); or, on a tinted rail, a raised highlight a step lighter than the rail. Editorial keeps the mark neutral because a reading page has little chrome and its accent belongs to focus; Glass does the same (`glass/color/guide.md`). Under a tint, a selected row in a dense table takes the quieter `surface.selected` and the current nav item the stronger one (`domains/color/deriving-a-ramp.md`).

**Counts in navigation.** Counts in a product's navigation take `accent.ink` even at rest, the one exception to plain counts staying in ink, because there the count is the reason to go there. A count of zero is hidden, not set in ink (`domains/patterns/shell.md`). Hover in navigation is the motion guide's hover indicator dial; colour gives it only its tokens.

**Links.** Text-coloured links keep a reading page calm and leave colour for focus, but must be underlined because colour isn't carrying them. In a product the accent already marks the action, the selection and "your turn"; navigation dyed in it competes with all three.

**Gradient fills.** Solid fills are the default: a gradient on a surface, a header or a chip is decoration. Where one is wanted it comes through a dial — the depth guide's primary-button finish or agent material — or a named `exception.<job>`, and if a product has one gradient it means one thing (`exception.ai-live`, `domains/patterns/agents-and-drafting.md`). Gradient strokes and glows are the depth guide's dial of that name.

**Avatars and records.** People and things get colour, because "who" and "which project" are questions a reader answers at a glance. An avatar is a solid fill, never white. A product's own team in the brand hue and outside people in a neutral fill tells the reader at once who is theirs; where the design gives every avatar one brand treatment, keep it (`color.keep-the-brand`), and add a person family on top only when people must be told apart. A project's hue is picked from its id, so it is the same wherever the project appears.

**Repeated checkboxes.** A control repeated down a screen lowers its load: a light grey box with an ink tick lets the tick's shape carry the state, where an inverted ink or accent block per tick shouts down the list. A brand-filled box is for a single standalone consent. A switch has no tick, so its fill is the state.

**Tiers, step and tertiary target.** Drop an unused middle tier's target, never the floor's; solving each target is `domains/color/deriving-a-ramp.md`. More tiers give prose finer emphasis, but each must clear the floor, so every extra one shrinks the steps; a light theme rarely fits more than five. A product has fewer, more distinct tiers, told apart at a glance across a dense table, and a wider margin above the floor to absorb the surfaces it wasn't measured on (hover, selected, zebra rows).

**Status palette.** A working reader meets errors, warnings and confirmations daily, each to be known at a glance, so a product needs all four. Elsewhere a status palette waits for something that reports state — a form, a subscription flow, a build status, a changelog's breaking-change marker — since four unused pairs are four tokens nobody maintains.

**Disabled control.** WCAG exempts an inactive control from the text floor, but it must still read as present: below about 2:1 a label reads as missing, not unavailable. `text.disabled` is a solid token, not opacity on the control, because opacity composites with whatever is under it, and over a tint or a translucent surface the label can vanish. It sits clearly below `text.tertiary`, so it never reads as a fourth tier; record its ratio with the tiers'. The other carriers are `color.disabled-means-unavailable`'s.

**Translucent set.** Starting values, measured over the lightest and darkest surface each can sit on; tinted toward the neutral hue if the solids are, since a pure-black hairline beside tinted greys reads as dirt.

**Theme control.** Following the device needs no control and nothing to load before the first frame. A toggle, where one is wanted: two states are predictable; "system" changes the page when the device crosses sunset, surprising someone who chose from the page's menu. Three follow the device for those who want it, and cost a live listener (`domains/color/theming-mechanics.md`).

**Dark page lightness.** Lower is more dramatic but leaves less room below the raised steps; a product's dark theme stacks panels, so its page sits higher.

**Status marker.** The product's choice is its default everywhere; a second style appears only where this table gives it. Inside a dense table row a state is `domains/patterns/lists-and-tables.md`'s.

| Marker | Built from | Fits when |
|---|---|---|
| Soft pill | `status.*.bg` fill, a deeper edge of its own hue, `status.*.fg` ink | Many per screen: a list, a table's state column where the row isn't dense (a dense row: `domains/patterns/lists-and-tables.md`) |
| Solid pill | `status.*.solid` with its on-solid text | Few, each of which must stand alone |
| Coloured text with a glyph | `status.*.fg` at `weight.strong` with its status glyph, no fill | A second state in a row that already carries a marker; a dense row, where `domains/patterns/lists-and-tables.md` decides |
| Glyph and word | The shape glyph (`domains/color/status-and-exceptions.md`) in `status.*.fg`, the word in ink | Boards and grouped lists, where the group already says much of it |

**A brand hue that is also a status hue.** A red brand and a red danger, or a green brand and a green success, read as each other. Usually the status moves, because a status must be unambiguous and a brand is also recognised by shape and placement. Where the brand colour must stay on a destructive action (a red brand's "Delete"), the word, the icon and a confirmation step say "destructive". Record the choice under `## Decisions`.

## Building it for a project

1. **List the jobs.** From `system/roles.md`, keep the colour roles this project has and strike the rest — no dark theme, no dark column; no status, no status rows. Add project roles under their nearest parent.
2. **Choose the neutral:** a hue (the brand's, or none) and a chroma from the dial, in OKLCH.
3. **Fix the ends, per theme:** `surface.page` and `text.primary` near-white and near-black in light, the dial's dark lightness and a light grey in dark.
4. **Place surfaces and lines** (`surface.raised`, `surface.hover`, `surface.pressed`, `surface.subtle`, `border.default`, `border.hover`) as small steps down from the page in light (or `surface.raised` a step up, white on a grey page), up in dark, spaced by contrast against it; what must be seen (an input's edge or fill well, an icon, the focus ring) clears the non-text floor.
5. **Solve the text tiers from contrast targets** (tertiary at the dial's target, the rest at least the minimum step apart) on each tier's worst surface; verify per theme with `contrast.mjs --ladder`.
6. **Derive the accent from the brand hue**, per theme: `text.on-accent` at the text floor and `focus` at the non-text floor on every surface; then its hover and the `surface.selected` tint (translucent, so it re-tints with the theme), re-measuring the lowest text tier on it too.
7. **Status pairs**, if the preset needs them, and the status marker; **exceptions and hue families**, each passing `color.every-hue-has-a-job`, every mark at the non-text floor on its grounds, with a key where it encodes.
8. **The translucent set** from the dial, for `border.layered` and any layered washes.
9. **Ask the choices made once**, and write it all as tokens, one block per theme, recording the ratios in `DESIGN.md`.

→ The contrast formula, surface spacing, the brand ramp, per-preset targets, and *Harbour*, a worked `product` example measured on its worst surfaces: `domains/color/deriving-a-ramp.md`. As code: `reference/web/color/tokens.md`.

## Auditing existing code

Collect evidence, then measure. The searches are in `reference/web/color/audit.md`. Evidence per law:

- **`color.tokens-name-jobs`.** Colour literals outside token files and artwork; one job at several values (every border value, every caption value).
- **`color.text-tiers-are-text-tokens`.** Mid-ramp steps used as text; icons on the top text tier by default.
- **`color.contrast-holds-on-the-worst-ground`.** Each tier measured on its worst surface; control edges, fill wells and needed marks measured on every ground, per theme; text-or-mark-on-fill pairs with no recorded ratio.
- **`color.translucent-over-the-unknown`.** Solid borders and washes on translucent surfaces or over images.
- **`color.focus-is-findable`.** Removed rings; rings on click; a ring beside the accent it shares.
- **`color.state-not-colour-alone`.** Error or success shown by colour alone; current or selected by a tier step alone; titles or regions greyed for state; text-coloured links with no underline.
- **`color.encoding-has-a-key`.** Colour-coded charts, calendars and tags with no legend and no label on the mark; badges with no definition on focus or tap.
- **`color.every-hue-has-a-job`.** Each hue outside accent, focus and status, and its job; third-party marks and illustration aside; a family hue on text or on a state; colour as decoration.
- **`color.keep-the-brand`** (when comparing to the original). A brand colour or gradient the original spent on selection, a data series, a meter, a mark or avatars, now grey or muted with no law cited.
- **`color.one-hue-acts`.** Two hues on buttons, links or "needs you" markers; navigation in the accent in a new system (in an existing design it's optional, `color.keep-the-brand`); two accent actions in one view.
- **`color.one-current-item`.** Two current items, or none; current marked by text colour alone; a mark that moves with the pointer; its label under the floor on the tint.
- **`color.status-hues-mean-status`.** A status shown in two hues across screens; danger red on a live state, a series or a plain count; status colour on a zero; an error message in ink; success on passed steps against the dial.
- **`color.disabled-means-unavailable`.** Empty values, "None" or absent options in the disabled look.
- **`color.themes-are-re-picked`.** Accents or family hues shared across themes; some gradient stops re-declared, not all; pure black.
- **`color.theme-is-one-switch`.** Two theme sources; a wrong-theme first frame; platform controls left light; components branching on the theme; context values compiled to literals.

Then measure, in every theme: each text tier on its worst surface (`contrast.mjs --ladder`), the focus colour at `--min 3` on every surface it can land on, each status foreground on the page and its tint, each needed mark on its grounds.

## Writing back to DESIGN.md

- **The ratios.** Every text tier, `text.disabled` and the focus colour, per theme, with the surface measured on, and every text-or-mark-on-fill pair per theme: `text.on-accent` on `accent`, `accent.ink` on its tint, each status fg on its bg, a field's identifying cue on its surface. Re-measure when a value in `## Colour` changes.
- **New roles.** Any you added — a missing `surface.selected`, a tier between secondary and tertiary — in the project's naming style, marked `proposed` until accepted.
- **The choices made once.** `status.marker`, and how a brand hue that is also a status hue was resolved.
- **Exceptions.** Each `exception.<name>` under **Exceptions**: what it's for, and why that reason can't spread; a family with its question, its members and the marks it may take.
- **`## Decisions`.** Which lists colour done and which don't; a surface left out of the tertiary check; a dial moved from its preset.

## Checklist

- [ ] Every colour is a token named for its job; literals only in artwork, third-party marks and shared constants.
- [ ] Text tiers are their own tokens; icons take their label's tier or one below.
- [ ] Every tier and needed mark clears its floor on its worst ground in each theme; tiers step down visibly; every pair is measured and recorded.
- [ ] Lines and washes over an unknown backdrop are translucent, and the set inverts between themes.
- [ ] Focus clears the non-text floor on every surface, with a gap, beside nothing that shares it.
- [ ] No state rides on colour alone or on a tier step; titles stay in ink.
- [ ] Colour that encodes has a key, or a label on the mark; badges explain themselves on hover, focus and tap.
- [ ] Every hue has a written job; exceptions are named, unspreadable and colour only their mark.
- [ ] Brand colour the design already spent on a job is still there, or the law that removed it is named.
- [ ] One hue acts per view; wayfinding stays neutral.
- [ ] One current item, marked by more than text colour, and the mark doesn't follow the pointer.
- [ ] Each status hue means one state on every surface and nothing else; errors are drawn in danger; zeros stay in ink.
- [ ] The disabled look marks only what can't be used now; empty is plain text.
- [ ] Every coloured value, every gradient stop included, is re-picked and measured per theme; nothing is pure black.
- [ ] One source of truth for the theme, in place before the first frame; context values are tokens that re-declare.
