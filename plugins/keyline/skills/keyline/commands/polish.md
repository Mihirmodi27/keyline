# `/keyline polish`

All six refining commands on one target, after a critique and the user's go-ahead. It's the finishing pass, and the default when the user says "make this better". It has two modes:

| | `/keyline polish` | `/keyline polish --deep` |
|---|---|---|
| Before changes | A short plan in chat, then the user's go-ahead | A plan page with before and after screens (`commands/plan.md`), then the user's approval |
| Changes | Six domain passes in one context, no ledger | A worker per domain, each with a full ledger (`system/workers.md`) |
| Target | As high as one round gets, said honestly | 8 or more on both scores, wherever the questions allow; `--to 9` raises it |
| Rounds | One | Until the target, each after a new plan page |
| For | Everyday fixes and tidy-ups, in minutes | A screen that has to ship; an hour or two on one screen |

**Order:** `type` → `color` → `layout` → `depth` → `motion` → `patterns`. Each builds on the one before: type settles the roles colour gives tiers to; spacing groups type that has stopped moving; surfaces sit on finished spacing and colour; motion animates surfaces that exist; words are checked last, in the product as it now stands. If a `patterns` change alters a label's length enough to move the layout, recheck that spot.

## Both modes start here

1. Read `DESIGN.md`. If it's missing, run `/keyline init` first and say so: polish without a profile is guessing.
2. **Agree the target**: the screen, flow or component. With no screen named, take the one the conversation is about; if there isn't one, ask which. "The whole app" is several polishes; offer to start with the screen readers see most (`commands/plan.md`, **Scope**).
3. **Critique and score**: the audit with `--smoke` and the detector, giving the design score, the ship score and every cap's owner (`commands/audit.md`, **One screen**). Use a critique of this target from this conversation or its report folder only if it ran the smoke test and gave both scores; otherwise run it now.

## The plan

Both modes plan the same way; fast says it in chat, deep on a page. Every item on a plan is one of three kinds, and both modes show them as three groups in this order:

| Kind | What it is | On the plan | Score |
|---|---|---|---|
| **Fix** | A broken law a reader is stopped by | Approved by default | Counts toward both scores; its cap holds until it lands |
| **Optional** | A change of look a law suggests, where the answer depends on the design's theme or taste (`commands/plan.md`, **What's optional**) | Offered unticked, with a line on why it's a choice | Never caps and earns no points |
| **Question** | Content or a feature only the owner can decide | Asked, with what each answer does | None, unless it carries a cap |

- **Fixes**, ranked by the points they lift, highest first. Only a law puts a fix on the plan. Each names its law (``color.contrast-holds-on-the-worst-ground``) and its evidence (a ratio, a count, a `file:line`), says what the reader will see, in the project's names, and names the cap it clears, if any. A fix that moves a dial off the preset, or knowingly breaks a law, says so: approving it is the user's agreement, and it goes under `## Decisions` when it's made. Hold the fixes that reach the target and no more; the rest waits for the next plan.
- **Optional changes**, each with its law, its evidence, what the reader would see, and its row's line on why it's a choice, with the standard beside it when the row names one. One the user approves is made like a fix, in its domain's pass.
- **Questions**, one for every finding marked `question`, and one for every fix owned `call` whose fix only the owner can choose, such as a top bar with no way to the nav on a phone, or an alert's place in the feed (`commands/audit.md`, **Caps**). That one is asked as a question that carries its cap. Each question says what the control or content is, why it's asked, and the cap if it carries one, and offers answers that fit it, each saying what it does. A dead control or placeholder link asked as a question (`commands/audit.md`, **Dead controls and placeholder links**) usually gets these three, and none of them moves the score:

  | Answer | What polish does |
  |---|---|
  | **Wire it** | Builds the smallest real behaviour: a link to a page that exists, a menu from data the page already has |
  | **Make it honest** | Removes the control, or disables it and says why: a `patterns.form-keeps-its-promise` fix |
  | **Keep it** | Leaves it as it is |

  A question that carries a cap gets answers that each say whether they lift it: "Pin it above the feed" lifts it, "Keep the order" doesn't, and an answer that doesn't marks its findings `accepted`, so the cap stays, named "by your choice". The patterns pass carries out every answer that changes something. A question not answered stays as it is, and so does any cap it carries.
- **A cap owned `app`** is neither a change nor a question. Say what would lift it: a running app, or a test account.
- **Scores**: both now, and both expected after the fixes and the answered questions. The expected score never sits above a cap the plan leaves standing.

**Remembered answers.** When the owner answers an optional change, yes or no ("yes, flat panels", "no, keep the shadows"), record the answer under `## Decisions` (format: `system/design-md.md`). Later plans read it and stop offering that change: a yes is now the design, and a no is kept. An optional change left unticked without a word isn't an answer, and a later plan may offer it again.

## Fast: `/keyline polish`

4. **Plan in chat**, a few lines in this shape:

   ```
   <Screen> · design <n> · ship <n>. <What holds each score, with its cap.>
   Fixes, most points first:
   - <what the reader will see>: <evidence> (<law>)
   - …and <n> smaller ones, by domain
   Optional, your taste:
   - <what would change>: <why it's a choice> (<law>)
   Questions:
   - <the control or content>: <each answer, and what it does>
   Expected after the fixes: design <n> · ship <n>. <Unanswered, a question stays as it is.>
   Go ahead with the <n> fixes? Yes / Choose / Not now
   ```

   Leave out a group with nothing in it. Then wait. **Yes** approves every fix, and the optional changes the user names in the same reply ("yes, and flat panels"); **Choose** approves the fixes and optional changes the user names; **Not now** ends the run with nothing changed. The user answers questions in the same reply.
5. **Six passes, one context.** Run `commands/refine.md` once per domain, in order, reading each domain's guide when its turn comes. Each pass makes the approved changes for its domain and holds the rest of the page to its laws: anything else it finds broken goes in the report and under `## Open issues`, not into the code.
6. **Smoke** when the round changed behaviour, then **a fresh score** (**Smoke and a fresh score**, below).

One round. Below 8, the report says what holds it, and **Next** offers `--deep`, or the questions when they're what holds it.

## Deep: `/keyline polish --deep`

A round is one approved plan page: its passes, the recheck, the smoke test and the fresh score.

4. **The plan page** (`commands/plan.md`), then wait for the user's approval. With an approved plan for this target whose changes aren't all `done`, start at step 5.
5. **A worker per domain**, in order, one at a time, each with its full ledger, as `system/workers.md` says (**In deep polish**). Each makes only its domain's approved changes; the patterns worker also carries out the questions' answers.
6. **One recheck** over the elements later passes touched, filtered by the properties each changed (`system/workers.md`, **The recheck**).
7. **Smoke** when the round changed behaviour, then **a fresh score** (below). Mark each plan change that landed `done`.
8. **At the target, done**: report.

**Below the target with work left**, go back to step 4 with a new plan page, made from the fresh score's folder. Never start another round without one.

**Stop and report** when the target is reached; when what's left needs an answer the user didn't give; or when a round moved neither score. Name what's holding it: usually a cap kept by the user's choice, a dial off the preset, the brand colour, a feature, or a fix outside this target.

## Smoke and a fresh score

**Smoke the pages you touched, when the round changed behaviour**: markup, script, a control, a route or a state, not only values in a stylesheet. Nothing is called **Ready to ship** unsmoked: if a round skipped the smoke test and its score reaches the bar, smoke then, before the verdict. Run `npx trykeyline smoke --base <url> --routes <the pages>`, or the same checks with your own browser (`commands/smoke.md`). Fix what this round broke before scoring. A bug that was there before the round is a question for the next plan, not a fix in this one.

**A fresh score**, the same way as the critique: the same pages, widths and themes, rendered and measured again into `<report dir>/round-<n>` (`commands/audit.md`, **A re-score is a fresh look**). The smoke findings are this round's, or the critique's when the round didn't smoke.

## In both modes

**Once approved, carry on through every domain without asking.** Stop only for a law that must be broken or a dial moved that the plan didn't show. Anything else that needs the user goes on the next plan.

**Decisions hold** (`commands/audit.md`, **Decisions already made**): don't undo one with a fix. What you couldn't fix is named as what's holding the score.

**Nothing to render.** A score from the code alone is capped below the bar (`commands/audit.md`, **Caps**), the plan page has no sample screens (`commands/plan.md`, **Without a browser**), and the smoke test can't run. Run one round, say the target can't reach the bar without something running, and ask for it.

Polish improves the screen it's given; it doesn't move navigation or add features (`commands/refine.md`, the limits), beyond what a question's answer asks for.

**Report**, once at the end of the whole polish:

- **The trail**: both scores at each round, with what earned each gain (design `5 → 8`, ship `5 → 8`).
- **The verdict**: **Ready to ship** when the ship score reaches the bar, or **Below the bar**, held at the score by the cap or question named ("held at 7 by your choice to keep the feed's order"). Never call a target below the bar ready, or finished.
- **The plan**: changes approved and changes made ("17 approved, 17 made").
- **Per domain, in order**: what changed and why, in a line or two each. A domain with nothing to change says so. Under `--deep`, then what the recheck changed.
- **What the smoke test found**, and what was fixed.
- **The cost** of each round, where the agent can see it: time, and tokens or workers used.
- What was measured, what went into `DESIGN.md`, and anything left for later, with its command.

**Next** (format in `SKILL.md`, `## The flow`), once, at the end of the whole polish rather than after each round or domain. At the bar: `polish` on the next screen with open issues; with none left, `audit` on a screen no report has covered. Fast, below 8: `polish --deep` on the same target, or the question holding it. Deep, below the target with work left: the new plan page's approval. Stopped: the question that's blocking it.

## From a report: `/keyline polish --from keyline-report`

After a whole-product audit, the report is the critique (step 3), in either mode. Read `<dir>/findings.json`. Take every finding whose `status` is `open`; skip `dismissed` ones, which include those a recorded decision keeps (`decided`). An `accepted` finding is a question already answered Keep it: it goes on the plan as answered and still caps the ship score. When the report has no smoke findings, smoke its pages first and add them (`commands/audit.md`, **One screen**, step 1). When it has no `designScore`, settle both scores (`commands/audit.md`, whole product, step 5).

- **Plan** from the findings (**The plan**), ranked by points, then wait for the go-ahead, or the approval under `--deep`.
- **Implement** the approved changes in polish order, as above, each pass on the pages and files they name, then smoke.
- **Mark each finding** an approved change fixed `status: "fixed"`. One you couldn't fix stays `open`, with a line in `detail` saying why.
- **Re-measure**, into a round folder inside the report over the same pages, then compare: `npx trykeyline audit --out keyline-report/round-2 --routes <the report's pages>`, then `npx trykeyline report keyline-report/round-2 --compare keyline-report`. Round 3 goes in `round-3` and compares with `round-2`. Inside the report folder, the rounds stay out of git and out of the detector. Re-running into the old folder would lose your own findings and dismissals. For source findings, the detector is enough. A finding that comes back is not fixed.
- **Judge again** (`commands/audit.md`, whole product, steps 3–5). Your own findings from the last round don't carry over: re-check each one and add back any that still stands. Then settle both scores and re-render the round's folder with `npx trykeyline report`. A new plan page, when one is due, is made from that folder.
- **Stop and report** as above: what was fixed, what's still open, the trail and the verdict.

Findings from `/keyline smoke` with `fix` commands work the same way.
