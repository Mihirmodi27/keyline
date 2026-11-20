# The ledger, workers and models

`polish` runs six domain passes, and the whole-product `audit` judges six domains. Done from memory, the later passes skip laws nobody re-read. Three things stop that without making a run cost more than the job needs, and they work in any coding agent:

- **The ledger.** Every pass answers every law, in a file a script checks. This is what stops skipping.
- **Workers, when they pay.** A pass runs in a fresh context only where the work is big enough to need one.
- **The strong model advises.** Reading and fixing go to a cheaper model where your agent lets you choose one. The strong model is spent on judgement.

## The ledger

`node <keyline>/scripts/ledger.mjs new <domain> --kind fix|audit --root <project root> [--round <n>] [--target <target>]` writes a blank ledger to `keyline-report/passes/`. It lists the domain's numbered laws, and under preset `glass` Glass's numbered recipes for that domain, all read from the guides when the ledger is made. Each law the detector has findings for carries them in `detector`, with rule, `file:line` and message. They're leads to start from. A detector rule covers part of a law, never all of it, so a law with no findings still needs looking at.

Each law gets one verdict:

| Verdict | Needs |
|---|---|
| `holds` | `seen`: what you looked at, as a `file:line`, a route at a width, or a measurement. "Checked" is not a pointer |
| `broken` | `seen` and `evidence`. In a fix pass, also `why` it was left; it goes to `## Open issues` |
| `fixed` | `seen` and `evidence` (fix passes only) |
| `n/a` | `why` it doesn't apply to this target |

Also fill in `touched`, each element the pass created or changed (`{ "where": "src/Note.tsx:12", "what": "callout → note" }`), and `outside`, what another domain owns (`{ "domain": "type", "where": "…", "note": "…" }`). An audit ledger also holds its `findings`, in the `findings.json` format (`system/reports.md`).

`node <keyline>/scripts/ledger.mjs check <file>` prints a few summary lines and fails until every law is answered. **A pass isn't done until it passes.** The script checks the form, not the judgement. Answer each law from what you looked at, not from what the law usually finds.

## Who does what

**The orchestrator** is the agent the user is talking to, usually on the strongest model. It owns the target, the score, the rounds, the smoke test, `## Decisions`, the **Next** line, and every question for the user. It spends itself on judgement: the plan for each round, a law knowingly broken or a dial moved, the score, the verdict. When workers run, it reads each ledger's `check` summary, not the ledger. Scoring is its own one-screen audit, which reads only the laws it ranks against.

**A worker** runs one pass. It starts with no memory of the conversation, so everything it needs is in its brief or in files.

## When to use workers

| Run | Default |
|---|---|
| A domain command alone (`/keyline type`) | Inline, with its ledger |
| `polish` on one screen or component | Inline, with a ledger per pass. Before each pass, re-read the files the brief names; don't carry an earlier pass's reading into it |
| `polish` on several screens, the whole product, or `--workers` | One worker per pass, **one at a time in polish order**: they edit the same files and each builds on the last |
| Whole-product `audit` | Six judges **at the same time**, since they only read |

An agent with no sub-agents runs every brief inline, in the same order. The ledger is the same either way.

## Models

Where your agent lets you choose a sub-agent's model, start workers and judges on a smaller, cheaper one than yours. They read guides and code, answer the ledger and make fixes in the project's names. A worker that meets a call it shouldn't make doesn't make it. It puts the call under "for the user" or "for the orchestrator": a law knowingly broken, a dial moved, a judgement of taste a law doesn't settle. You answer it, or ask the user. Where you can't choose, everything runs on one model and nothing else changes.

## The brief

Fill it in and send it as it is. Paths are absolute: a worker doesn't know where Keyline is.

```
One Keyline <domain> pass, <fix | audit>, on <target>. Round <n>.
Keyline: <absolute path to this skill>. Project root: <absolute path>. Preset: <the target's: its area's under ## Profile, else the project's>.

Read these first, and work from them, not from memory:
1. <keyline>/SKILL.md: "What every command holds to", and the note on `Keyline guard:` (follow <keyline>/commands/guard.md if one appears after your edits).
2. Fix: <keyline>/commands/refine.md, all of it. Audit: <keyline>/commands/audit.md, "The whole product", step 3, for <domain> only.
3. DESIGN.md: ## Profile, ## <Domain>, ## Decisions. A decision beats a dial.
   <No DESIGN.md yet: "There is no DESIGN.md. Judge against preset <assumed preset>, chosen because <reason>.">
4. The guide sections refine.md step 1 names (audit: ## Auditing existing code and ## Checklist), and the glass guide under preset glass.

From the conversation: <what the user asked for and ruled out; decisions agreed this session that aren't in DESIGN.md yet; the "To reach 8–9" items for this domain; notes earlier passes left for <domain>>.

Your ledger: <path>. Start from the detector findings attached to each law, answer every law, then run
  node <keyline>/scripts/ledger.mjs check <path>
until it says complete.
Don't ask the user anything, and don't make a call a law doesn't settle: put it under "for the orchestrator". Don't add to ## Decisions: propose the entry instead. <Audit: change no code or DESIGN.md.>
Reply with the check summary, then "for the orchestrator" if anything needs a call.
```

## In polish

1. **Round 1 runs all six domains**, so every law gets answered once. Make each ledger with `--round 1 --target <target>`.
2. **Later rounds run only the domains with work left**: those the new **To reach 8–9** names, and those with `outside` notes waiting. Each gets a new ledger for the round. The others keep their last ledger, which still stands.
3. **Settle** (polish step 5) without new ledgers. Recheck the elements later passes list under `touched` against each earlier domain's laws, fix within that domain, and update that domain's ledger: change the verdicts that moved, then run `check` again.
4. With workers, run `check` on each worker's ledger yourself. If it's incomplete, send the worker back with the missing lines. Don't fill them in for it.

## In the whole-product audit

1. After step 2 has measured, make six audit ledgers (`--kind audit --report <report folder>`) and start the six judges together. Under `polish --from`, the report folder is the round's own, such as `keyline-report/round-2`. With no `DESIGN.md`, pass the preset you assumed as `--preset`. Each judge gets the report folder, its screenshots and the code. Its findings go in its ledger, not in `findings.json`.
2. When all six pass `check`, merge them, naming the ledgers you made this run so none left from an earlier run comes back: `node <keyline>/scripts/ledger.mjs merge <report folder> <the six ledgers>`. A code-alone audit has no `findings.json` yet, so merge starts one. Then do steps 4 to 8 yourself.

The one-screen audit stays as it is. It ranks a few changes, and it reads only the laws the screen's biggest problems point to.
