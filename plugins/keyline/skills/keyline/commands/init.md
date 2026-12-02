# `/keyline init`

Fit Keyline to this project: find out once what it calls things, who it's for and where it already breaks the laws, and write that down in `DESIGN.md` at the project root.

**Read:** `system/guide.md`, then `system/roles.md`, `system/presets.md` and `system/design-md.md`. `system/detection.md` when the scan leaves you unsure where a stack keeps its tokens.

**Steps:** follow `system/guide.md` from step 1 to step 5. Before writing `## Open issues`, read the law headings of each domain guide you cite, so every citation names the law by its id: `grep -n '^### `' <keyline>/domains/*/guide.md`. Once the preset is chosen, read every guide's `## Dials` for its column, since each dial the code breaks is an open issue unless the user says it's deliberate (`system/guide.md`, §5): `awk 'FNR==1{p=0; print "== " FILENAME} /^## /{p = /^## Dials/} p' <keyline>/domains/*/guide.md`.

- **Chosen once.** Each guide's "Chosen once" table lists choices good products make differently, with no preset default. Answer each one the code already shows (a product with a sidebar has chosen its shell; one with bordered fields has chosen its field) and record it as found. Skip the ones for screens the product doesn't have. Ask only the rest, all in one message, each with a recommended answer and why. Never ask one at a time.
- **Preset `glass`:** the values come from the tables in each `glass/<domain>/guide.md`, under the project's existing names wherever it has them, not from the whole folder. Each row of `system/presets.md`, **Where Glass departs**, goes under `## Decisions` as Glass's own choice, so the audit doesn't raise it. There is no `glass/patterns/`; patterns take the dials of the preset nearest the reader.
- **`DESIGN.md` already exists:** this is `/keyline sync`, not a rewrite. Say so and run that instead.
- **A new project with no interface yet:** there is nothing to scan. Ask what the product is and who reads it, propose a preset, and write `## Profile` and each domain's section with the preset's defaults from those `## Dials`, marked as defaults. Generate tokens only if asked (`system/guide.md` §6).
- **Run for some domains only** (another command found `DESIGN.md` missing): write `## Profile` and those domains' sections, and leave the rest for a full run.
- **An audit ran earlier in this conversation** (stage 1 of the flow in `SKILL.md`): its findings go into `## Open issues`, one line each like any other: the problem, its evidence and the law. Recheck each against the code, but don't rediscover them, and leave out the review's fixes and commands, which the refining passes work out again. Reuse its preset unless the scan argues for another, and say so if it does.

**Report**, briefly: the preset and the evidence for it, how many roles mapped cleanly, which names you proposed, and the three open issues that matter most.

**Next** (format in `SKILL.md`, `## The flow`): `polish` on the screen most open issues fall on (`SKILL.md`, flow rule 4). **Or:** `audit` on the main screen, when no review ran before this.

Generating tokens is a separate request.
