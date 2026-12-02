# The `DESIGN.md` format

One file at the project root. It is the contract between the project and every Keyline command: they read it before touching an interface, and write decisions back to it when a decision changes.

It is written for two readers at once — a person skimming it to learn the system, and a model looking up one row. That settles most format questions: tables for anything looked up, a sentence of reasoning for anything decided, and **stable section headings**, because each command finds its section by its heading.

## Rules

- **The project's names, always.** The `Name here` column holds whatever the codebase already calls the thing — a Tailwind class, a CSS custom property, a theme key, a component prop. The `Role` column holds the canonical role from `roles.md`.
- **Where the project has no name for a role it needs**, propose one in the project's existing naming style and mark it `proposed`. Detect the style from what's there — `--color-text-muted` implies `--color-text-<tier>`; `ink.soft` implies `ink.<adjective>`; a project with evocative names (`dek`, `keyline`, `whisper`) gets evocative proposals. Don't import a naming scheme the project doesn't use.
- **Values as the code states them.** `14px`, `0.875rem`, `text-sm` — whichever the source uses, with the resolved pixel value in parentheses where it's a scale step or a unit conversion. A value that differs per theme gets a column per theme.
- **Contrast is written down, not implied.** Every text tier carries its measured ratio against the surface it's checked on, per theme. Setup computes them with `scripts/contrast.mjs`.
- **Leave out what isn't there** (`roles.md`, rule 1). An empty row reads as a requirement.
- **Decisions carry a reason and a date.** A dial the user chose to move off its preset, or a law they chose to break, goes under `## Decisions`. A dial the code breaks with no such choice is an open issue (`system/guide.md`, §5).
- **Changes a law forced are recorded too.** A change made because of a law that a later session might undo — a white page replacing a grey one, a removed animation — goes under `## Decisions` marked *law*, so it isn't "fixed" back.
- **A taste answer is a decision.** When the owner answers an optional change on a plan, yes or no, it goes under `## Decisions` as a *user decision* that names the change and its row in the taste table (`commands/plan.md`, **What's optional**), so a later plan can match it and stop offering it.
- **The decisions log reads as the current state, not a diary.** Each entry is dated and marked by who decided — *user decision*, *client feedback*, or *law* — newest first. A new decision on a subject replaces the entry it supersedes rather than sitting below it; git history keeps the old one.
- **The detector reads tables, not prose.** `scripts/check.mjs` takes the preset from the `Preset` row under `## Profile` (and turns the live guard off for a `| Guard | off |` row there — leave the row out to keep it on), durations from every table row under `## Motion` (the duration ladder and the named exemptions), and z-index values from `## Layout` rows whose role starts `z.` or whose `Name here` is a z utility. A value written only in a sentence, or only as `var(--…)`, is invisible to it, so these tables state values. **Every value in those tables is approved**, so record the ladder the code mostly uses, not every value it contains: a duration or z-index used once or twice, or a few ms from a neighbour, is an open issue to snap, not a rung. The detector warns when a `duration.*` role is no longer than the role for a smaller change.
- **One component per job, and the table says which.** `## Components` names the component that does each job the product repeats — the button, the dialog, the card, the field — by role, file and export. The detector reads it: a new component built like a listed one, or a `<button>`, `<input>`, `<select>`, `<dialog>`, `<table>` (or `role="dialog"`, `"switch"`, `"menu"`, `"tooltip"`, `"tablist"`) styled by hand where a listed component does that job, is pointed back at the listed one. List only components that exist; a job with none is left out, not `proposed`.

## Template

Copy this shape. Drop any table or row that doesn't apply; add project roles under the canonical role they refine.

````markdown
# Design system

> Keyline reads this before touching UI, and writes back to it when a decision changes. Edit it by hand whenever you like — it is the source of truth for intent, the code is the source of truth for values. Set up YYYY-MM-DD.

## Profile

| | |
|---|---|
| Product | One line: what it is and who it's for |
| Reader | What the reader is mostly doing — reading, working, or being persuaded |
| Preset | `editorial` · `product` · `expressive`, or `glass` (modimihir.com's exact system) |
| Areas | Routes or directories on a different preset, e.g. `app/(marketing)/** → expressive` |
| Stack | Framework, styling approach, component library |
| Tokens live in | Paths, e.g. `src/styles/tokens.css`, `tailwind.config.ts` |
| Themes | `light`, `dark` — and the mechanism: attribute, class, media query |
| Motion | CSS only, or the library in use |
| Not the product | Paths in the repo that aren't the interface, such as `docs/source` or design references: the detector leaves them out |
| Scope | What the product is built and scored for: widths (`desktop and phone`, or `desktop only`), roles, portals. The audit and smoke test skip a width it leaves out |

## Type

**Families** — `family.text`: Inter (self-hosted, `next/font`), `family.mono`: JetBrains Mono.

| Role | Name here | Size | Leading | Tracking | Weight | Tier |
|---|---|---|---|---|---|---|
| `type.title` | `text-title` | 20px | 1.25 | −0.02em | 600 | `text.primary` |
| `type.body` | `text-base` | 15px | 1.6 | 0 | 400 | `text.primary` |
| ↳ `pull-quote` (project role) | `.pull` | 18px | 1.4 | 0 | 400 italic | `text.primary` — separated by a 3px rule and the italic voice |

**Weights** — `weight.regular` 400, `weight.strong` 600.

## Colour

**Text** — checked against `surface.page` unless noted.

| Role | Name here | Light | Ratio | Dark | Ratio |
|---|---|---|---|---|---|
| `text.primary` | `--ink` | `#16161a` | 17.4:1 | `#ececef` | 16.1:1 |

**Surfaces**, **Lines and fills**, **Signal** — same columns, without ratios except for `focus` (3:1 against its worst surface).

**Exceptions** — each chromatic spend beyond the accent, with what it's for and why that reason can't spread.

## Layout

| Role | Name here | Value |
|---|---|---|
| `measure.reading` | `max-w-prose` | 65ch (≈ 620px) |
| `table.style` | `<DataTable>` | Framed — dense data people scan and compare |

**Radius ladder** — and the corner shape (`superellipse(1.5)` unless the product records otherwise).

| Role | Name here | Value |
|---|---|---|
| `radius.control` | `rounded-md` | 6px |
| `radius.card` | `rounded-xl` | 12px |

**z-index ladder** — low to high, rows `z.below`, `z.raised`, `z.popover`, `z.dismiss`, `z.nav`, `z.overlay`, `z.toast`, `z.skip-link` as used.

| Role | Name here | Value |
|---|---|---|
| `z.popover` | `z-popover` | 20 |
| `z.overlay` | `z-overlay` | 60 |
| `z.toast` | `z-toast` | 70 |

**Breakpoints**

| Role | Name here | Value | What changes |
|---|---|---|---|
| `bp.rail` | `lg` | 1024px | The table of contents moves into the margin rail |

Plus any forks (places where touch and pointer get different components).

## Surfaces

| Level | Surface | Edge | Shadow | Layer |
|---|---|---|---|---|
| `elevation.floating` | `bg-popover` | `border-subtle` | `shadow-md` | `z-popover` |

Plus `material.translucent` tiers, if any, and their fallbacks.

## Components

| Role | Component | Variants / notes |
|---|---|---|
| `button` | `Button` in `src/components/ui/button.tsx` | `variant`: default, quiet, danger |
| `dialog` | `Dialog` in `src/components/ui/dialog.tsx` | confirmations too (`patterns.confirmation-states-the-loss`) |
| `card` | `src/components/Card.tsx` | one object only (`depth.card-is-one-object`) |

The role is a plain word for the job (`button`, `input`, `select`, `checkbox`, `radio`, `switch`, `dialog`, `menu`, `tooltip`, `tabs`, `table`, `card`, `badge`, `avatar`, `toast` — or the project's own); the component cell names the file and, if the file exports more than one, the export.

## Motion

| Role | Name here | Value | Used for |
|---|---|---|---|
| `duration.state` | `--dur-fast` | 150ms | hover colour, icon swaps |
| `ease.standard` | `--ease-out` | `cubic-bezier(0.2, 0, 0, 1)` | everything but colour |

**Named exemptions** — motion off the ladder on purpose: set pieces, exits, spring opacity, crossfade pairs.

| Exemption | Values | Why |
|---|---|---|
| Greeting | 900ms | Set piece: plays once a session, so it is not state (`motion.exemptions-are-named`) |
| Menu exit | 120ms | Closing runs faster than opening |

Plus springs by character, and the reduced-motion policy in one sentence.

## Patterns

**Voice** — plain and direct, like a colleague who knows the work; warm only when something is finished, never on errors or payments; no "we", "your" only to tell two things apart. **Nouns** — one per kind of thing: task (never "issue"), note, project, member. **Row second line** — `{type} from {origin}`. **Destructive** — delete, remove, sign out: last in menu, no icon; projects and accounts need a typed word. **Shortcuts** — ⌘K palette, J/K, F filter, Escape one layer. **Remembered views** — tasks and meetings per page; folders pinned to folders.

## Decisions

- YYYY-MM-DD — Panels flat, no shadow: offered as optional, and chosen. (User decision; taste, surface treatment.)
- YYYY-MM-DD — The current nav item keeps its weight, not a tint: offered as optional, and turned down. (User decision; taste, how the current item is marked.)
- YYYY-MM-DD — Card titles at 500, not 600: they read heavy beside the pane title. (User decision; the type guide dial.)
- YYYY-MM-DD — Three weights, not two: the billing screens need a 600 heading weight above the 500 that lifts lines inside rows. (Client feedback; the type guide dial override.)
- YYYY-MM-DD — Page on white `surface.page`, not the grey `bg-neutral-50`: the text tiers failed against the grey. (Law; the colour guide.)

## Open issues

- `text.tertiary` (`--ink-faint`) is 3.1:1 on `surface.subtle` in light — fails 4.5:1. Used in 14 files.
````
