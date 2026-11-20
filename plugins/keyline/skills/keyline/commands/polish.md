# `/keyline polish`

All six refining commands on one target: a critique and its score, a plan page the user approves, then only the approved changes, one domain pass at a time, and a fresh score. It's the finishing pass before something ships, and the default when the user says "make this better". `--to 9` raises the bar from 8 (`commands/audit.md`, **The score out of 10**).

A round is one approved plan: its passes, the settling pass, the smoke test and the fresh score.

**Order:** `type` → `color` → `layout` → `depth` → `motion` → `patterns`. Each builds on the one before: type settles the roles colour gives tiers to; spacing groups type that has stopped moving; surfaces sit on finished spacing and colour; motion animates surfaces that exist; words are checked last, in the product as it now stands. If a `patterns` change alters a label's length enough to move the layout, recheck that spot.

**Steps:**

1. Read `DESIGN.md`. If it's missing, run `/keyline init` first and say so: polish without a profile is guessing.
2. **Agree the target**: the screen, flow or component, and the score it should reach (8, or what `--to` sets). With no screen named, take the one the conversation is about; if there isn't one, ask which. "The whole app" is several polishes; offer to start with the screen readers see most (`commands/plan.md`, **Scope**).
3. **Critique and score**: the audit, the smoke test and the detector together, with the design score, the ship score and every cap's owner (`commands/audit.md`, **One screen**). Use a critique of this target from this conversation or its report folder only if it ran the smoke test and gave both scores; otherwise run it now.
4. **Plan** (`commands/plan.md`): the plan page, then wait for the user's approval. With an approved plan for this target whose changes aren't all `done`, start at step 5.
5. **Implement only the approved changes**, and the calls answered Wire it or Make it honest. Run `commands/refine.md` once per domain, in order, each pass with its own ledger, inline or with workers as `system/workers.md` says (**When to use workers**, **In polish**).
6. **Settle**: one settling pass over the elements later passes touched, filtered by the properties each changed (`system/workers.md`, **Settling**).
7. **Smoke the pages you touched, when the round changed behaviour**: markup, script, a control, a route or a state, not only values in a stylesheet. Nothing is called **Ready to ship** unsmoked: if a round skipped the smoke test and its score reaches the bar, smoke then, before the verdict. Run `npx trykeyline smoke --base <url> --routes <the pages>`, or the same checks with your own browser (`commands/smoke.md`). Fix what this round broke before scoring. A bug that was there before the round is a call for the next plan page, not a fix.
8. **A fresh score**, the same way as the critique: the same pages, widths and themes, rendered and measured again into `<report dir>/round-<n>` (`commands/audit.md`, **A re-score is a fresh look**). The smoke findings are step 7's, or the critique's when step 7 didn't run. Mark each plan change that landed `done`.
9. **At the target, done**: report.

**Below the target with work left**, go back to step 4 with a new plan page, made from the fresh score's folder. Never start another round without one.

**Stop and report** when the target is reached; when what's left needs a call the user didn't give; or when a round moved neither score. Name what's holding it: usually a cap kept by the user's choice, a dial off the preset, the brand colour, a feature, or a fix outside this target.

**Decisions hold** (`commands/audit.md`, **Decisions already made**): don't undo one with a fix. What you couldn't fix is named as what's holding the score.

**During a round**, carry on through every domain without asking: the approval covers it. Stop only for a law that must be broken or a dial moved that the plan didn't show. Anything else that needs the user goes on the next plan page.

**Nothing to render.** A score from the code alone is capped below the bar (`commands/audit.md`, **Caps**), the plan page has no sample screens (`commands/plan.md`, **Without a browser**), and the smoke test can't run. Run one round, say the target can't reach the bar without something running, and ask for it.

Polish improves the screen it's given; it doesn't move navigation or add features (`commands/refine.md`, the limits), beyond what a call answered Wire it asks for.

**Report**, once at the end of the whole polish:

- **The trail**: both scores at each round, with what earned each gain (design `5 → 8`, ship `5 → 8`).
- **The verdict**: **Ready to ship** when the ship score reaches the bar, or **Below the bar**, held at the score by the cap or call named ("held at 6 by your choice to keep Switch workspace"). Never call a target below the bar ready, or finished.
- **The plan**: changes approved and changes made ("17 approved, 17 made").
- **Per domain, in order**: what changed and why, in a line or two each. A domain with nothing to change says so. Then what the settling pass changed.
- **What the smoke test found**, and what was fixed.
- **The cost** of each round, where the agent can see it: time, and tokens or workers used.
- What was measured, what went into `DESIGN.md`, and anything left for later, with its command.

**Next** (format in `SKILL.md`, `## The flow`), once, at the end of the whole polish rather than after each round or domain. At the bar: `polish` on the next screen with open issues; with none left, `audit` on a screen no report has covered. Below it with work left: the new plan page's approval. Stopped: the call that's blocking it, put as the question.

## From a report: `/keyline polish --from keyline-report`

After a whole-product audit, the report is the critique (step 3). Read `<dir>/findings.json`. Take every finding whose `status` is `open`; skip `dismissed` ones, which include those a recorded decision keeps (`decided`). An `accepted` finding is a call already answered Keep it: it goes on the plan as answered and still caps the ship score. When the report has no smoke findings, smoke its pages first and add them (`commands/audit.md`, **One screen**, step 1). When it has no `designScore`, settle both scores (`commands/audit.md`, whole product, step 5).

- **Plan** from the findings (step 4), ranked by points, then wait for approval.
- **Implement** the approved changes in polish order, as above, each pass on the pages and files they name, then settle and smoke.
- **Mark each finding** an approved change fixed `status: "fixed"`. One you couldn't fix stays `open`, with a line in `detail` saying why.
- **Re-measure**, into a round folder inside the report over the same pages, then compare: `npx trykeyline audit --out keyline-report/round-2 --routes <the report's pages>`, then `npx trykeyline report keyline-report/round-2 --compare keyline-report`. Round 3 goes in `round-3` and compares with `round-2`. Inside the report folder, the rounds stay out of git and out of the detector. Re-running into the old folder would lose your own findings and dismissals. For source findings, the detector is enough. A finding that comes back is not fixed.
- **Judge again** (`commands/audit.md`, whole product, steps 3–5). Your own findings from the last round don't carry over: re-check each one and add back any that still stands. Then settle both scores and re-render the round's folder with `npx trykeyline report`. A new plan page, when one is due, is made from that folder.
- **Stop and report** as above: what was fixed, what's still open, the trail and the verdict.

Findings from `/keyline smoke` with `fix` commands work the same way.
