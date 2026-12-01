# The ledger, workers and models

`polish --deep` runs six domain passes and a recheck, and the whole-product `audit` judges six domains. Done from memory, the later passes skip rules nobody re-read. The ledger stops that; one shared inventory, workers and model choice keep the cost in proportion to the job. Fast polish and a domain command run alone use none of this (`commands/polish.md`).

## The ledger

`node <keyline>/scripts/ledger.mjs new <domain> --kind fix|audit --root <project root> [--from <report dir>] [--round <n>] [--target <target>] [--only <ids>] [--screens <files>] [--out <file>]` writes a blank ledger to `keyline-report/passes/`, git-ignored with the report (`system/reports.md`). Its rows are the domain's laws, its dial rows and its checklist lines, and under preset `glass` Glass's recipes and checklist for that domain, all read from the guides when the ledger is made. A patterns ledger also lists the checklist of each kind-of-screen file in `domains/patterns/`; `--screens shell,lists-and-tables` keeps only the files for screens the product has, from `DESIGN.md`'s scope. There are no rows for the steps of a pass. A relative `--out` resolves against `--root`.

**The shared inventory.** `--from <report dir>` attaches the critique's findings, the audit runner's and the detector's, to the law each cites, with rule, `file:line` and message. Every pass starts from those measurements and the shots in `<report dir>/shots/`, and re-measures only what it changes. They're leads to start from. A finding covers part of a law, never all of it, so a row with no findings still needs looking at.

Each row gets one verdict:

| Verdict | Needs |
|---|---|
| `holds` | `seen`: what you looked at, as a `file:line`, a route at a width, or a measurement. "Checked" is not a pointer |
| `broken` | `seen` and `evidence`. In a fix pass, also `why` it was left; it goes to the next plan page and `## Open issues` |
| `fixed` | `seen` and `evidence` (fix passes only) |
| `n/a` | `why` it doesn't apply to this target |

Also fill in `touched`, each element the pass created or changed, with `props`, the CSS properties or attributes it changed (`{ "where": "src/Note.tsx:12", "what": "callout → note", "props": ["padding", "border-radius"] }`), and `outside`, what another domain owns (`{ "domain": "type", "where": "…", "note": "…" }`). An audit ledger also holds its `findings`, in the `findings.json` format (`system/reports.md`).

`node <keyline>/scripts/ledger.mjs check <file>` prints a few summary lines and fails until every row is answered. The script checks the form, not the judgement. Answer each row from what you looked at, not from what the rule usually finds.

## Who does what

**The orchestrator** is the agent the user is talking to. It owns the target, the critique, both scores, the plan page, the smoke test, `## Decisions`, the **Next** line, and every question for the user. It reads each ledger's `check` summary, not the ledger. Scoring a target is its own one-screen audit; under `polish --from`, the whole-product audit's steps 3 to 5.

**A worker** runs one pass. It starts with no memory of the conversation, so everything it needs is in its brief or in files. A worker that meets a call it shouldn't make doesn't make it. It puts the call under "for the orchestrator": a law knowingly broken, a dial moved, a judgement of taste a law doesn't settle.

- **A proposed *law* entry** for `## Decisions` is checked against the other domains' laws before the orchestrator records it. In the trial, a colour decision blocked `motion.hover-keeps-layout`.
- **A question that isn't a law broken or a dial moved** goes to the next plan page. It doesn't stop the round.

## When to use workers

| Run | Workers |
|---|---|
| `polish --deep` | A worker per domain, always, **one at a time in polish order**: they edit the same files and each builds on the last. Then one recheck worker |
| Whole-product `audit` | Six judges **at the same time**, since they only read |

An agent with no sub-agents runs the briefs inline, one after another, in the same order. Before each, it re-reads the files the brief names and doesn't carry an earlier pass's reading into it. The ledger is the same either way.

## Models

Where your agent lets you choose a sub-agent's model:

- **The strongest you have:** every fix pass, the audit judges, the plan, the scores and the verdict.
- **A cheaper one:** only the recheck and the mechanical steps, such as making ledgers, shooting sample screens and re-rendering reports.

Where you can't choose, everything runs on one model and nothing else changes.

## The brief

Fill it in and send it as it is. Paths are absolute: a worker doesn't know where Keyline is.

```
One Keyline <domain> pass, <fix | recheck | audit>, on <target>. Round <n>.
Keyline: <absolute path to this skill>. Project root: <absolute path>. Preset: <the target's: its area's under ## Profile, else the project's>.
Inventory: <report dir>. Start from its findings.json and shots/; re-measure only what you change.

Read these first, and work from them, not from memory:
1. <keyline>/SKILL.md: "What every command holds to", and the note on `Keyline guard:` (follow <keyline>/commands/guard.md if one appears after your edits).
2. Fix: <keyline>/commands/refine.md, all of it. Recheck: <keyline>/system/workers.md, "The recheck". Audit: <keyline>/commands/audit.md, "The whole product", step 3, for <domain> only.
3. DESIGN.md: ## Profile, ## <Domain>, ## Decisions. A decision beats a dial.
   <No DESIGN.md yet: "There is no DESIGN.md. Judge against preset <assumed preset>, chosen because <reason>.">

Approved changes for <domain> (from <report dir>/plan/plan.json): <for each: id, title, law, files, detail; the answer to any question it carries out>. Make these and no others.
From the conversation: <what the user asked for and ruled out; decisions agreed this session that aren't in DESIGN.md yet>.

Your ledger: <path>. Start from the findings attached to each row, answer every row, then run
  node <keyline>/scripts/ledger.mjs check <path>
until it says complete.
Don't ask the user anything, and don't make a call a law doesn't settle: put it under "for the orchestrator". Don't add to ## Decisions: propose the entry instead. <Audit: change no code or DESIGN.md.>
Reply with the check summary, then "for the orchestrator" if anything needs a call.
```

## In deep polish

1. **The first round runs all six domains**, so every row gets answered once. Make each ledger with `--round 1 --target <target> --from <report dir>`.
2. **Later rounds run only the domains the new plan has approved changes in.** Each gets a new ledger for the round, from the fresh score's folder. The others keep their last ledger, which still stands.
3. **Then one recheck** (below).
4. Run `check` on each worker's ledger yourself. If it's incomplete, send the worker back with the missing lines. Don't fill them in for it.

## The recheck

Later passes create and change elements the earlier ones never saw: the depth pass turns a callout into a note, and nothing has given the note its type role. One recheck worker, after the domain passes (`commands/polish.md`, **Deep**), works only on the elements in the ledgers' `touched` whose changed `props` an earlier domain owns:

| Domain | Owns |
|---|---|
| type | `font-*`, `line-height`, `letter-spacing`, `text-transform` |
| colour | `color`, `background*`, `border-color`, `fill`, `stroke`, `outline-color` |
| layout | `margin`, `padding`, `gap`, `width`/`height`, `inset`, `grid*`/`flex*`, `border-radius`, `border-width`, `z-index`, `position` |
| depth | `box-shadow`, `backdrop-filter`, `filter`, `opacity` on surfaces |
| motion | `transition*`, `animation*`, `transform`, `will-change` |
| patterns | text content, labels, ARIA, roles, `href`, form attributes |

Each domain with something to check gets a narrow ledger: `ledger.mjs new <domain> --kind fix --root <project root> --from <report dir> --round <n> --only <ids> --out keyline-report/passes/round-<n>/<domain>-recheck.json`, where `<ids>` are the rows those elements bear on (`law-3,dial-2`). The worker fixes within that domain and answers every row. A domain with nothing touched in its properties gets no recheck ledger.

## In the whole-product audit

1. After step 2 has measured, make six audit ledgers (`--kind audit --report <report folder>`) and start the six judges together. Under `polish --from`, the report folder is the round's own, such as `keyline-report/round-2`. With no `DESIGN.md`, pass the preset you assumed as `--preset`. Each judge gets the report folder, its screenshots and the code. Its findings go in its ledger, not in `findings.json`.
2. When all six pass `check`, merge them, naming the ledgers you made this run so none left from an earlier run comes back: `node <keyline>/scripts/ledger.mjs merge <report folder> <the six ledgers>`. A code-alone audit has no `findings.json` yet, so merge starts one. Then do steps 4 to 7 yourself.

The one-screen audit stays as it is. It ranks a few changes, and it reads only the laws the screen's biggest problems point to.
