---
name: keyline
description: "Design, review and fix interfaces with one set of laws, applied in the project's own tokens and names. Commands: init (write DESIGN.md), sync, audit, smoke, plan, type, color, layout, depth, motion, patterns, polish. Use to set up or document a design system, review, critique, score or audit a UI and polish it until it scores 8 out of 10, or improve typography, colour, contrast, dark mode, spacing, layout, hierarchy, cards, shadows, glass and translucent surfaces, animation, hover and focus states, UI copy, forms, dashboards, and agent and AI chat interfaces; or to click through a running app for broken flows, dead buttons and broken links. Also for screens that feel generic, boxy, cluttered or template-made, and for building new UI. Not for backend-only work."
---

# Keyline

Keyline gives an agent the judgement of a careful interface designer, as laws it can apply and check. **The laws are the same for every project; the values never are.** A setup pass reads the codebase once and writes `DESIGN.md`, which maps the project's own token names onto Keyline's roles and picks a preset for its reader. Every other command works through that file, in the project's names.

Paths in these files are relative to this skill's folder. In shell commands it is written `<keyline>` — substitute the folder this file is in.

## Running it

`/keyline <command> [target]` — the target is a route, file, directory or component. Without one, `plan`, `type`, `color`, `layout`, `depth`, `motion`, `patterns` and `polish` take the screen the conversation is about, and ask which when there isn't one; `init`, `sync` and `smoke` take the whole project, and `audit` says how it chooses. `/keyline` alone says where the project stands in the flow below and which command comes next.

| Command | Does |
|---|---|
| `init` | Scans the codebase and writes `DESIGN.md` |
| `sync` | Reconciles `DESIGN.md` with code that has moved |
| `audit` | On a screen: a designer's ranked read. On the whole product: every page in a browser and every law in the code, with evidence, scored per domain, in one HTML report. Both score it out of 10 and say what would take it to 8–9 |
| `smoke` | Uses the running product like a tester and reports broken flows with steps to reproduce |
| `plan` | The `polish --deep` plan page: ranked fixes, optional changes and the questions only the user can answer, with before and after sample screens |
| `type` | Scale, weights, leading, tracking, numerals, fonts |
| `color` | Tokens, contrast, status colours, themes |
| `layout` | Measure, spacing, radii, lines, z-index, breakpoints |
| `depth` | Elevation, shadows, scrims, translucent surfaces |
| `motion` | Durations, curves, springs, reduced motion |
| `patterns` | Labels, buttons, forms, dialogs, agent UIs, dashboards |
| `polish` | A critique, a plan, then only the approved changes, all six domains in order, and a fresh score. Fast by default: the plan in chat, one round in one context. `--deep`: a plan page, a worker and a ledger per domain, and a new plan page each round until 8/10; `--from keyline-report` plans from an audit's findings |

**No command named?** Pick the one the request is about, say which, and go: "set up", "document", "extract" → `init`; "review", "critique", "what's wrong", "feedback", "check everything", "lint", "score", "rate it", "out of 10", "audit the app", "find accessibility issues", "find AI slop", "is this accessible" → `audit`; "test the flows", "click through", "find broken links", "does it work", "smoke test" → `smoke`; "what would you change", "show me first", "plan" → `plan`; "font", "headings", "typography" → `type`; "colour", "contrast", "dark mode" → `color`; "spacing", "padding", "alignment", "cramped" → `layout`; "shadow", "card", "glass", "modal" → `depth`; "animate", "transition", "feels janky" → `motion`; "copy", "labels", "form", "dialog" → `patterns`; "make it better", "clean this up", "finish", "quick" → `polish`; "get it to 8", "ready to ship", "launch", "thorough" → `polish --deep`. Building something new runs the relevant domains' `## Building it for a project` sections, in polish order. `colour`, `typography`, `spacing`, `animate` and `copy` work as aliases, and `critique` is `audit` on one screen.

## The flow

Users shouldn't need to know the commands. A project goes through Keyline in four stages, and every report hands over to the next one.

| Stage | Command | What it leaves for the next stage |
|---|---|---|
| 1. Review | `audit` on one screen for a ranked read, or on the whole product for every law, scored | What's wrong, a design score and a ship score, and what would take it to 8–9, before anything is written down or changed |
| 2. Set up | `init`, or `sync` when `DESIGN.md` already exists | `DESIGN.md`: the project's names, its preset, and the review's findings as `## Open issues` |
| 3. Plan | `polish`, `polish --deep`, or one domain command when one domain holds the problem; each starts with a critique and both scores | Fast: the fixes ranked in chat, with any optional changes and questions. Deep: a plan page (`commands/plan.md`), with before and after sample screens |
| 4. Change | The same command, once the user approves | Only the approved changes, smoke-tested, a fresh score, and what was learned recorded back to `DESIGN.md`. Fast runs one round in one context; deep runs a worker per domain |

Fast stops after one round and offers `--deep` below 8. Deep, below the target with work left, goes back to stage 3 with a new plan page, never a silent round (`commands/polish.md`). 8 out of 10 is the bar a screen clears before it ships (`commands/audit.md`, **The score out of 10**).

**Where a project stands**, worked out from the files, in this order:

1. No `DESIGN.md` → stage 1, `audit` on the main screen. **Or:** `audit` on the whole product, for every law scored.
2. `DESIGN.md` behind the code: style or token files changed in commits made after `DESIGN.md` last was (`git log -1 --format=%cI -- DESIGN.md` against the same for those files; outside git, their modification times) → stage 2, `sync`.
3. A plan (`plan/plan.json`) in `keyline-report/` or a folder inside it, with `approved` empty → stage 3: show the page again and ask. Approved, with changes not yet `done` → stage 4, `polish --deep` on its target.
4. `## Open issues` has entries → stage 3, `polish` on the screen most of them fall on. An issue cited at a shared stylesheet's line falls on every screen that uses it; when they spread evenly, take the screen readers see most.
5. Nothing open → stage 1 again, `audit` on a screen no report has covered.

**`/keyline` alone:** show the four stages and mark the one the project is at with its evidence in a line ("no `DESIGN.md` yet", "7 open issues, 4 on `/settings`", "a plan for `/` waiting for your answer"). Its **Next** line is the offer.

**Every report ends with the next step**, as its last line:

> **Next:** `/keyline polish /settings` (stage 3): the four open issues there are layout and colour.

One command with its target, and the reason in the user's terms, written for what this run found or changed, never a stock line. A plan page's **Next** is the approval itself (`commands/plan.md`). A second route goes on its own line as **Or:** only when it's as good a fit: the stage's other target (the whole product beside one screen), or a different stage the user has asked for, such as a read before any change. Each command's file says which command comes next for it. Write the command the way the user calls this skill: `/keyline:keyline` when it runs as a Claude Code plugin, `/keyline` otherwise, or the agent's own prefix if it uses another.

Then start nothing until the user picks. An approved plan is the user picking, and its changes run through to the fresh score (`commands/polish.md`, **In both modes**). A guard note asks nothing.

## Before any command

1. **Read `DESIGN.md`** at the project root. `## Profile` gives the preset and any areas on another preset; each domain has its own section; `## Decisions` overrides the preset's defaults and must be respected; `## Open issues` is what's already known.
2. **No `DESIGN.md`:** for `init`, that's the job; `smoke` doesn't need one. `audit` is stage 1 and reviews from the code; its file says how. For anything else, run `init` for the domains this command touches — `## Profile` and those domains' sections — do the task, then recommend a full `/keyline init`. Don't refuse.
3. **Load the command's file**, `commands/<command>.md`. It says which guides to read, and which sections; read them, don't work from memory of them.
4. **Preset `glass`:** the exact system from modimihir.com. Beside each domain guide, read `glass/<domain>/guide.md` for the exact recipes behind the values in `DESIGN.md`; from its `assets/`, take only the files its `## Assets` list names for what you're changing. There is no `glass/patterns/`: patterns take the dials of the preset nearest the reader.

## What every command holds to

- **The project's names, always.** Reason in roles (`text.secondary`, `duration.state`), write code in whatever the project calls them. Never rename a project's tokens; never add a second token system beside the first. Where a role you need has no row, reuse a value already doing that job; otherwise add one in the project's naming style, marked `proposed`.
- **One component per job.** Before writing a button, field, dialog, card or any piece the product repeats, look under `## Components` in `DESIGN.md` and in the code for the one that does that job, and use it — with a new variant if this case differs. Write a new component only for a new job, and add it to the table.
- **One owner per decision.** Before making a design decision — how the current item is marked, a control's height, a toast's place — look it up in `system/decisions.md` and read its owner: the one law, dial or pattern rule that decides it. Every other mention of it in the rulebook is a pointer there. A decision the index doesn't list is found through the guides, and when two places seem to answer it differently, the owner the index names wins and the clash is reported.
- **Measure, don't estimate.** Mechanical laws are checked by `<keyline>/scripts/check.mjs`; contrast comes from `<keyline>/scripts/contrast.mjs`; inventories from `<keyline>/scripts/scan.mjs`; counts from the code. A finding carries its evidence: a ratio, a count, a `file:line`.
- **Laws hold under every preset; dials move between them.** A change that would break a law, or move a dial off the preset, is said out loud and asked about first, on the plan. When the user agrees, it goes under `## Decisions` with its date and reason.
- **Taste is offered, not imposed.** A change of look whose answer depends on the design's theme goes on a plan as optional, never as a fix (`commands/plan.md`, **What's optional**).
- **Keep what the design already chose.** An existing interface keeps its brand colour and gradients wherever they do a job, and its corners stay at least as round. Only a law removes something, and the report names that law: a pass that leaves the screen greyer or boxier than it found it has to say why.
- **Under `polish --deep` and in the whole-product audit, every rule gets a verdict**: each law, dial row and checklist line, in a ledger that `scripts/ledger.mjs check` passes, with workers and models as `system/workers.md` says.
- **Findings are not fixes.** `init`, `sync`, `audit`, `smoke` and `plan` change no code; they write only `DESIGN.md` and their reports.
- **No change to the project before the user approves a plan**: the go-ahead in chat for fast polish and a domain command, the plan page under `polish --deep` (`commands/plan.md`). Then only the approved changes, each in the domain that owns it. What an approved change makes necessary is part of it: fixing what it caused in an earlier domain, removing what it orphaned, answering a guard note on its own edit (`commands/refine.md`, steps 5 and 7). Anything else goes on the next plan, with the domain that owns it.
- **Write back.** A decision that changes the system — a new role, a moved dial, a law knowingly broken, a change a law forced that a later session might undo (marked *law*) — goes into `DESIGN.md`, so the next session starts from it: roles and values in the domain's section, decisions under `## Decisions` (format: `system/design-md.md`). Open issues are one line each with evidence; fixed ones come off.
- **Look at the result.** When the project can be rendered, render it before and after a change and look at both themes, a narrow width, and reduced motion where they apply. Code that reads right can still look wrong. Check every page you touched for corners, padding and alignment: mixed corner radii on one screen fail it.

**A note starting `Keyline guard:`** after an edit is Keyline's detector running as a hook, not the user. Follow `commands/guard.md` before moving on.
