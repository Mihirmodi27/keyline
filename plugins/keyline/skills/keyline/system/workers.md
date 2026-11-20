# Workers and the ledger

`polish` runs six domain passes in one go, and the whole-product `audit` judges six domains. Done in one context, the later passes work from a fading memory of guides read long before, and rules nobody re-reads get skipped. Two things stop that, and they work in every agent:

- **The ledger.** Every pass answers every rule it's held to, in a file a script checks.
- **Workers.** Each pass runs in a fresh context that reads only what that pass needs.

## The ledger

`node <keyline>/scripts/ledger.mjs new <domain> --kind fix|audit --root <project root> [--round <n>] [--target <target>]` writes a blank ledger to `keyline-report/passes/`. It lists the domain's laws, each row of its dials, each checklist line, the Glass recipes and checklist under preset `glass`, and, for a fix pass, the steps and limits of `commands/refine.md`. All of them are read from the guides when the ledger is made.

Each rule gets one verdict:

| Verdict | Needs |
|---|---|
| `holds` | `seen`: what you looked at, as a `file:line`, a route at a width, or a measurement. "Checked" is not a pointer |
| `broken` | `seen` and `evidence`. In a fix pass, also `why` it was left; it goes to `## Open issues` |
| `fixed` | `seen` and `evidence` (fix passes only) |
| `n/a` | `why` it doesn't apply to this target |

A fix pass's own steps and limits (`pass/…`) are answered the same way. `holds` means done, and `seen` is what was run or read: the detector command, the routes swept, the `## Decisions` entries read.

Also fill in `touched`, each element the pass created or changed (`{ "where": "src/Note.tsx:12", "what": "callout → note" }`), and `outside`, what another domain owns (`{ "domain": "type", "where": "…", "note": "…" }`). An audit ledger also holds its `findings`, in the `findings.json` format (`system/reports.md`).

`node <keyline>/scripts/ledger.mjs check <file>` prints a few summary lines and fails until every rule is answered. **A pass isn't done until it passes.** The script checks the form, not the judgement. Answer each rule from what you looked at, not from what the rule usually finds.

A domain command run on its own (`/keyline type`) keeps a ledger too: `commands/refine.md` says where.

## Who does what

**The orchestrator** is the agent the user is talking to. It owns the target, the score, the rounds, the smoke test, the settling, `## Decisions`, the **Next** line, and every question for the user. It doesn't run the domain passes or read their guides for them. It reads each ledger's `check` summary, not the ledger itself. Scoring is the one exception: polish's starting score and re-scores are the orchestrator's one-screen audit, which reads only the few laws it ranks against.

**A worker** runs one pass. It starts with no memory of the conversation, so everything it needs is in its brief or in files.

## Two ways to run, one protocol

- **With sub-agents.** If your agent can start a sub-agent with its own fresh context, give each pass to one, with the brief below. Polish's workers run **one at a time, in polish order**, because they edit the same files and each builds on the last. The audit's six judges only read, so they run **at the same time**.
- **Inline.** With no sub-agents, run each brief yourself, in the same order. Before each pass, re-read the files the brief names. Don't carry an earlier pass's reading into it. The ledger is the same either way, and it's the part that stops rules being skipped.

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
   The ledger was made with that preset passed as --preset.
4. The guide sections refine.md step 1 names (audit: ## Auditing existing code and ## Checklist), and the glass guide under preset glass.

From the conversation: <what the user asked for and ruled out; decisions agreed this session that aren't in DESIGN.md yet; the "To reach 8–9" items for this domain; notes earlier passes left for <domain>; for a settling pass, the elements to recheck>.

Your ledger: <path>. Answer every rule in it, then run
  node <keyline>/scripts/ledger.mjs check <path>
until it says complete.
Don't ask the user anything. Put questions under "for the user" in your reply. Don't add to ## Decisions: propose the entry instead. <Audit: change no code or DESIGN.md.>
Reply with the check summary, then "for the user" if anything needs their call.
```

## In polish

1. Before each domain's pass, make its ledger (`--round <n> --target <target>`) and brief the worker. Add any `outside` notes earlier passes left for this domain.
2. When the worker replies, run `check` on its ledger yourself. If it's incomplete, send the worker back with the missing lines. Don't fill them in for it.
3. **Settle** (polish step 5). For each earlier domain, collect the `touched` entries from later passes and the `outside` notes left for it. Each domain with any gets a settling pass: a fix pass on just those elements, with its own ledger (`--out keyline-report/passes/round-<n>/<domain>-settle.json`).
4. Questions under "for the user" stop the round, as `SKILL.md` says for a law broken or a dial moved. Agreed decisions go into `## Decisions` from the orchestrator.

## In the whole-product audit

1. After step 2 has measured, make six audit ledgers (`--kind audit --report <report folder>`) and start the six judges together. Under `polish --from`, the report folder is the round's own, such as `keyline-report/round-2`. With no `DESIGN.md`, pass the preset you assumed as `--preset`. Each judge gets the report folder, its screenshots and the code. Its findings go in its ledger, not in `findings.json`.
2. When all six pass `check`, merge them, naming the ledgers you made this run so none left from an earlier run comes back: `node <keyline>/scripts/ledger.mjs merge <report folder> <the six ledgers>`. A code-alone audit has no `findings.json` yet, so merge starts one. Then do steps 4 to 8 yourself.

The one-screen audit stays as it is. It ranks a few changes, and it reads only the laws the screen's biggest problems point to.
