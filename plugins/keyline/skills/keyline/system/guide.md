# Design System Setup

Keyline's domain guides know how a type ladder, a colour system or a motion system should behave. They don't know *your* project: what it calls its greys, which font it ships, whether it has a dark theme, whether its reader is skimming a dashboard or reading an essay. This guide finds out once and writes it down in `DESIGN.md` at the project root, so every later session and every other command starts from the same facts.

The job is **translation, not replacement**: the project keeps its names, and setup records which role each one does (`roles.md`).

The contract lives in `system/`: `roles.md` (the canonical roles, and which may share a token), `presets.md` (the four starting characters and how to choose), `design-md.md` (the file's format and a template).

## 1. Scan

From the project root:

```sh
node <keyline>/scripts/scan.mjs . --ignore src/content
```

`--ignore` takes a path prefix and repeats; use it for directories of prose, documentation or code samples, or their example values count as the project's. The output is a markdown inventory — the stack, where custom properties are declared, every value by frequency, and signals for theming, reduced motion, focus handling and font loading. `--json` gives everything.

The scan reads source text, so it can't see a value computed at runtime, a class assembled from strings, or a theme passed through a provider. Open the top token file and the root layout, and read a page, a card and a menu end to end. `system/detection.md` lists where each stack keeps its tokens.

**Frequency is the signal.** A size used in 40 files is a role; a size used once is a stray or a genuine one-off, and deserves a look rather than an assumption.

## 2. Map what's there onto the roles

For each canonical role in `roles.md`: which of the project's names does that job, and with what value? Map by usage, not by name — a `gray-500` that every caption uses *is* `text.tertiary`.

Five places projects have quietly broken a law:

- **One token doing two jobs.** A grey used for borders and text: a border needs 3:1, text 4.5:1, and one value rarely serves both. Record the coupling as an open issue; don't split it yet.
- **A job with no token.** Captions at six greys, durations typed inline. Propose a name in the project's style (`design-md.md` says how to detect it) and mark it `proposed`. Where a whole domain has no tokens — no type tokens, no motion tokens — record that as one open issue, not one per role; that domain's refining pass proposes a full set in the project's style, marked `proposed`.
- **Roles the list doesn't have.** A `keyline`, a `pull-quote`, a `kicker`: a project role each (`roles.md`, rule 2), separated by size, weight, leading, colour or a rule. If nothing separates one, that's a finding.
- **Boxes as the default.** Every section, stat and list in a card, cards inside cards, a bento grid of unlike sections, tinted strips behind labels, uppercase eyebrows over every section (a label role recorded in capitals is not one), more than two chip shapes (a state marker and a kind tag are the two), a second hue that calls for attention (a hue family answering what, where or who under `product` is not one), success colour on done steps where completion isn't the news (a sequence the reader passes through, not a board or queue). Count the boxes per main screen and list each that holds more than one object (`depth.card-is-one-object`, `layout.content-on-the-page`); a panel that the divider table (`layout.sections-show-their-boundaries`) gives a settings or form group is not one. If the user has a reference interface they've already approved, screenshot each main screen beside it; the gaps are open issues.
- **Values on no ladder.** Twenty-three font sizes, fourteen radii. Cluster them by usage, propose the ladder, list the strays that could snap to a neighbour unseen.

Then the components: for each job the product repeats — button, field, select, dialog, menu, card, badge, toast — which component does it, by usage, not by name (the one forty screens import is the button, whatever it's called). Two components doing one job is an open issue (`patterns.one-role-one-style`), and so is a job done by hand-styled elements everywhere with no component at all. Record the one that does each job under `## Components`; where two compete, record the one more screens use and list the other under `## Open issues`.

Compute contrast; don't estimate it:

```sh
node <keyline>/scripts/contrast.mjs --ladder "#ffffff" "#16161a" "#4b4b52" "#6b6b73"
```

`--ladder` takes a surface then the text tiers, top first, and checks each clears 4.5:1 **and** that they strictly descend — every tier passing while two are indistinguishable means the hierarchy is gone. Run it per theme against the worst surface each tier lands on; use `--min 3` for icons, borders and the focus ring.

## 3. Choose the preset

From what the reader is mostly doing — reading, working, or being persuaded — propose `editorial`, `product` or `expressive`, and offer `glass` only as `presets.md` says (**Glass stands apart from the three**).

State the evidence: *"Mostly long-form pages under `app/blog`, two weights in use, one accent — this reads as `editorial`."* Mixed projects get a base preset plus areas: `product`, with `app/(marketing)/** → expressive`. Write each area as `` `pattern → preset` `` in the `| Areas |` row, separated by ` · `: a path in the project (`app/blog/**`, or `app/blog` for the folder), or a route starting with `/` (`/docs/**`) for pages whose files the router doesn't name. `**` crosses folders, `*` doesn't, and the most specific match wins. Then `npx trykeyline check` lists the areas it read, so you can see they match.

Code that contradicts the preset, such as a `product` codebase with five weights, doesn't change the preset. Where it breaks a dial, §5 says where it goes.

## 4. Ask only what the code can't answer

At most five questions, each with your recommendation first:

1. **The preset**, if the evidence doesn't settle it or you're proposing something the codebase doesn't yet look like: the three, your recommendation first, with Glass apart as `presets.md` shows it.
2. **Themes**, if only one exists: is a second planned? It changes how tokens should be structured now.
3. **Couplings**, where splitting one changes what users see — "captions and borders share `gray-500`; split them?"
4. **Names**, only when proposing several at once and the project's style is ambiguous.
5. **Scope**, once, unless the user has said it: which widths (phone or not), which roles and which portals the product is built for. Write it as the `Scope` row of `## Profile`. What's out of scope isn't built, and the audit and smoke test don't walk it, so it isn't scored.

Don't ask what you can find out, and don't ask for approval of the whole mapping — write it and let the user correct the file.

**When you can't stop to ask** — a headless or scheduled run, or a user who said to go ahead — take your recommendation for each question, write the file, and list each one under `## Decisions` marked *(?) assumed*, with the alternative, so the user can overturn it in one edit. A later command treats an *(?) assumed* entry like any decision until the user changes it.

## 5. Write `DESIGN.md`

Follow `system/design-md.md`: the project's names in `Name here`, canonical roles in `Role`, values as the source states them, measured contrast for every text tier, per-theme columns only where themes exist, nothing for roles the project lacks. Then:

- **`## Open issues`**: every law and every dial the code breaks, one line each with evidence (a ratio, a count, a file). Cite each law by the right number (`commands/init.md`).
- **`## Decisions`**: a dial the code breaks moves here only when the user says it's deliberate, with their reason. Until then it stays an open issue, so a plan can fix it.

## 6. Generating tokens, only when asked

Apart from the `glass` preset's drop-in files under `glass/<domain>/assets/`, the set ships no token files, because the right file depends on the stack. Asked for tokens — for a new project, or to fill `proposed` rows — generate them **in the project's existing mechanism**: a Tailwind v4 `@theme` block, a `tailwind.config` extension, CSS custom properties, a JS theme object, a design-tokens JSON. Match the existing layout and naming; never add a second token system beside the first.

With no tokens yet, `presets.md` and each domain guide's `## Dials` section give defaults. Say they're defaults, choose names with the user, and record the choices in `DESIGN.md`.
