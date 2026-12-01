# Layers

Every rule Keyline states sits in exactly one layer, and is said once, in the file that owns it. Anything said a second time is a pointer to the owner, never a restatement.

| Layer | Holds | The test | Lives in |
|---|---|---|---|
| **Law** | A relation true of any interface on any platform — web, iOS, Android, desktop. It states no value. Breaking it is a fix, and it moves a score. | It held in every product it was tried on, and it names no number, font, colour or component library. | `domains/<domain>/guide.md`, `## Laws` |
| **Pattern** | How one kind of screen or component applies the laws, with its options named. | It is only true of one kind of screen. | `domains/patterns/<kind>.md` |
| **Preset** | Values and taste: sizes, ladders, hues, radii, durations, curves, icon family, and which option a pattern takes. Changing one is a choice, offered on a plan as optional. | It changed between products, or a reasonable designer would choose differently. | Each guide's `## Dials`; `system/presets.md` for the characters; `glass/` for the Glass system |
| **Reference** | How to build it: derivations, worked methods, and one platform's mechanics. | It says how, not what. | The domain's other files; one platform's mechanics in `reference/<platform>/` |
| **Process** | How Keyline itself works: scope, plans, rollout, recording decisions. | It is about the agent, not the interface. | `SKILL.md`, `system/`, `commands/` |

A rule true of one product only is none of these. It belongs in that product's `DESIGN.md`, under `## Decisions`.

## Sorting a rule

1. Does it state a value — a number, a named font, a colour, a library? Then it's a dial, or a law with a dial inside it: split it into the relation (the law) and the value (the dial row it reads).
2. Is it only true of one kind of screen? Then it's a pattern, and the pattern names the laws it applies.
3. Does it say how, in one platform's terms (CSS, a framework, an API)? Then it's reference; if a relation sits inside it, that relation is a law.
4. Does a reasonable design go the other way? Then it's a preset option. Where two good products chose differently, the pattern lists both as options with no default, and `init` asks.
5. Otherwise it's a law.

## How a law is written

```markdown
### `type.size-follows-rank` Size follows rank

*Was type law 3.*

**The one-sentence law, as a relation.** Then the reason, in a few sentences. Then what the dial sets, by name (the "heading ceiling" dial), never its value.

→ On the web: `reference/web/<file>.md`. Worked method: `domains/type/<file>.md`.
```

- **The id** is `<domain>.<kebab-case-slug>`, a few words that say what the law protects. Ids are stable: a law that's reworded keeps its id; a law that merges into another lists its id as a `Was` on the survivor.
- **`Was`** names every old law number (and sub-letter) the law takes over, so a `DESIGN.md` written against the old numbers still resolves. `system/law-ids.json` is generated from these lines (`node <keyline>/scripts/law-ids.mjs`); don't edit it by hand.
- **Platform-neutral.** A law names roles and relations (`type.body`, "the current item", "a control in a row"), never CSS properties. Where a law needs mechanics to hold on the web, it points to `reference/web/`.
- **One checklist line per law**, in `## Checklist`, as the law's bold sentence or a shorter check of it, in the same order.
- **A cross-reference** names the id: "colour law `color.state-not-colour-alone`", or just the id in backticks.

## Dials

A dial row names one value or one choice, and gives it per preset: `editorial`, `product`, `expressive`. Glass's values are in `glass/<domain>/guide.md`, not in these columns. A choice that good products make differently gets a row whose cells are the options, with no default (`Choose at init`); `init` asks about it once and records the answer in `DESIGN.md`.

## Pattern files

`domains/patterns/` holds the laws of interaction and copy in `guide.md`, and one file per kind of screen:

| File | Covers |
|---|---|
| `shell.md` | Navigation shells, sidebars, top bars, switchers, the account menu |
| `lists-and-tables.md` | Tables, lists, boards, cards as a view, choosing and switching views |
| `filters-and-toolbars.md` | Search, filters, sort, toolbars over a list |
| `forms-and-onboarding.md` | Fields, validation, sign-in, sign-up, setup, creating an object |
| `dashboards.md` | Home and overview pages, stat strips, figures, charts on a dashboard |
| `timelines-and-calendars.md` | Timelines, Gantt views, calendars, chronologies |
| `agents-and-drafting.md` | Agent and chat surfaces, tool calls, reasoning, drafting workspaces, live states |
| `dialogs-and-destructive.md` | Dialogs, sheets, confirmation, destructive actions, undo |
| `states-and-notifications.md` | Empty, loading, error states, toasts, notifications, activity feeds, action items |
| `copy.md` | Voice, labels, messages, the glossary |

### How a pattern file is written

```markdown
# Lists and tables

Applies `layout.one-corner-character`, `type.cut-text-reads-in-full`, … (the laws this kind of screen leans on, by id).

## Chosen once

| Choose at init | Options |
|---|---|
| First view of a list | a table, other views behind a toggle · the view the content's shape suggests |

## Rules

### One header style per product
*Was patterns law 10.*  (only where it takes an old number over)

**The rule, in one sentence.** Then the reason, and what each option looks like. Values name a dial or a token, never a number on their own.

## Checklist

- [ ] One line per rule, in the same order.
```

- **Rules in a pattern file have no ids.** They are checks for one kind of screen, not laws; a rule that turns out to hold on every screen moves up into a guide as a law.
- **Every "Choose at init" row is also listed in `domains/patterns/guide.md`, `## Dials`, in its "Chosen once" table**, with a pointer to the pattern file. `init` and the ledger read the guides' dials, not the pattern files, so an option listed only in a pattern file is never asked.
- **Platform-neutral.** Same as a law: mechanics go to `reference/web/patterns/`.
