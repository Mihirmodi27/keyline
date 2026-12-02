# `/keyline audit`

An interface inspected as a reader meets it and as its code is written: what the eye lands on first, which laws it breaks, and the evidence for each. The target sets how far it goes:

- **One screen** — a route, file, component or flow is named, or the conversation is about one screen: a designer's close read, in chat. What the reader notices first, what's working, the few changes that matter most, ranked, each tied to a law. Follow **One screen** below.
- **The whole product** — nothing is named and no screen is in view, or the user asks for the app, the site, every page: every page at desktop and phone, light and dark, every law checked with evidence, AI slop and accessibility included, scored per domain, and written up as one report a person can read, filter and share. Follow **The whole product** below.

Both end with two scores out of 10 (below) and a **To reach 8–9** section: 8 is the bar a screen clears before it ships, and `polish` plans the way to it (`commands/polish.md`, **The plan**).

Say which in your first line ("Auditing `/settings` as one screen"), so the user can widen or narrow it.

**Write back** at the end: every change or open finding that names a law goes under `## Open issues` in `DESIGN.md`, one line each with its evidence, replacing the entries for what it covered that are now fixed.

## Decisions already made

Read `## Decisions` in `DESIGN.md` and `.keyline/decisions.json` before you raise anything. What they keep is settled: the detector and the report already leave those findings out, and your own read never raises them again, in any words. When a finding of yours would undo a recorded decision, say that instead, naming it: *"this conflicts with k3 (capitals on the eyebrow); the reason given was the brand guideline"*. Only the user can drop a decision.

A decision outlives the report, so only the user makes one. When they say a finding is deliberate, record it in their words: `npx trykeyline keep <file:line or report id> --reason "<their words>"` (or `node <keyline>/scripts/keep.mjs`). Never record one on your own judgement, and never to clear a finding you couldn't fix: a kept finding no longer counts against the score. For a choice the design made once that a rule raises on every page (pills at 11px), keep the rule on that element instead of each finding: `npx trykeyline keep --rule type/tiny-text --element .pill --reason "<their words>"`. A contrast failure on text can't be kept. A width `## Profile`'s `Scope` leaves out isn't walked at all, and the report says so. Dismissing a finding inside this report (step 4 below) holds for this report alone.

## The score out of 10

Two numbers a person reads first, in half points. Score what a reader meets, not the effort that went in.

- **The ship score** (`score` in `findings.json`) has every cap applied. It's the one that says ready to ship.
- **The design score** (`designScore`) is the same judgement held only under the caps polish can lift: where the design itself stands.

The table and the anchors are the same for both.

| Score | Means |
|---|---|
| 10 | Nothing a careful designer would change |
| 9 | Every law holds; what's left is taste |
| 8 | **Ready to ship.** No reader meets a broken law: small strays at most, nothing a reader would notice |
| 7 | Close: one law a reader feels, in one place |
| 5–6 | Works, but a reader feels the faults: several laws broken, or one broken everywhere |
| 3–4 | Broken for someone across the main task: text they can't read, a main flow they can't complete |
| 1–2 | Broken across the board |

**Caps.** Evidence holds the score down whatever the judgement says. Only an open fix sets a cap (**Fix, optional or question**, below). Never score above the lowest cap that applies:

- **6** while any error is open, whether the audit, the smoke test or your own read found it. Text that fails contrast is always one. So is a single dead control that's a fix (**Dead controls and placeholder links**, below), owned `call` when it was there before the run: it caps the score at 6, and 3–4 stays for a main task that's broken.
- **7** while a law a reader feels is broken: any open warning (a machine warning you judge wrong is dismissed, with the reason, not ignored), and on the whole product any domain scoring 2.
- **5** while a domain isn't working as a system: on the whole product, any domain scoring 0 or 1.
- **7** when the score comes from the code alone. What the reader sees hasn't been looked at.

**Every cap has an owner**, who can lift it. The report puts it on each cap as a chip:

- **Polish can lift it** (`polish`): a law polish can fix. Contrast, type, layout, overflow and every other domain finding.
- **Needs your call** (`call`): findings in `flow` and `runtime`, such as dead clicks, broken links, stuck states and console errors, and any finding marked `"owner": "call"`. Polish didn't cause them and doesn't build features unasked, so the plan puts them to the owner (`commands/polish.md`, **The plan**).
- **Needs a running app** (`app`): any finding marked `"owner": "app"`, such as a page behind sign-in with no test account, and the code-alone cap.

A finding's own `owner` always wins over its domain's. The design score is held only under caps owned `polish`; the ship score under all of them. The domain scores count only fixes polish can lift, so a page with three dead clicks can show patterns at 4 of 4: the clicks hold the ship score, as caps, when they're fixes.

**Fix, optional or question.** Every finding has a `kind`, one of the three a plan holds (`commands/polish.md`, **The plan**). Mark it `optional` when its change is a row of the taste table (`commands/plan.md`, **What's optional**), and `question` when the rule for dead controls below says so. Everything else is a `fix`, which a finding with no `kind` is too. Only fixes cap the scores and count in the domain scores. An optional finding never does, and neither does a question: a question carries a cap on the plan only when a fix behind it does.

**Dead controls and placeholder links** are scored by what the control is:

| The control is | Kind | Score |
|---|---|---|
| The only place its feature lives: a bell not repeated anywhere else, a workspace switcher | Question: wire it, or leave it | No change either way |
| A repeat of something that works elsewhere | Fix: remove the repeat | Held until it's removed |
| A link to a page that doesn't exist yet | Question: point it somewhere, or leave it | No change either way |
| A control that says it does something it doesn't, such as a range that only relabels | Fix: make it do it, or stop saying it | Held until it's fixed |

The smoke runner marks the first three (`commands/smoke.md`, **Fix or question**). The fourth is your judgement: a click can't tell that a control lies, so mark it a fix when you find one. An answer of "leave it" means leave it: nothing changes and the score doesn't move.

**`accepted`** is how a question that carries a cap, answered Keep it, is recorded. The finding stays open, still caps the ship score, and the cap says "kept by your choice". It isn't a decision: `keep` (**Decisions already made**) records that a finding is wrong for the product and stops raising it, while `accepted` records that the user chose to ship with a real problem.

**Consistency notes don't score.** A note that names what the project already has — the token a raw value equals (`*/raw-*` as info), a component copied or hand-rolled (`depth/component-copy`, `depth/hand-rolled`), a page that strays from its siblings (`*/stray-page`) — guides the next change and goes in the report, but costs no domain anything, in the draft or in your judgement. What the reader feels from the same cause (a corner that visibly doesn't match) is scored as that, from what you see.

**New checks report as notes first.** Rows of controls at mismatched heights or radii (`layout/row-mismatch`), a mark taller than its label (`type/mark-over-label`), text larger than the page's top heading (`type/rank-inverted`), an error drawn in ink (`color/error-not-danger`), a pill padded tighter at its sides than twice its top (`layout/pill-padding`), an empty state with no glyph (`patterns/empty-no-glyph`), and, from the smoke test, a hover that moves layout (`layout/hover-shift`) or a current item whose mark follows the pointer (`color/current-follows-pointer`) come from corrections owners had to make by hand. They report as notes that cost no score until their precision is measured on real products. Read each one: a true finding goes on the plan under the law it names, a false one is dismissed in the report with why.

**A re-score is a fresh look.** After changes, render and measure again, the same way as the first time. Don't tick off the list of what was changed. A change that didn't land, or a finding that comes back, earns nothing. Each half point gained names what earned it.

**To reach 8–9** is the path, not a repeat of the findings:

- which changes clear which cap, and in what order (polish order unless a cap says otherwise);
- the command that makes each one;
- the score you expect after them;
- anything that needs the owner's call because no law settles it: a dial off the preset, the brand colour, a feature.

At 8 or above, the section is **To reach 9**, or says what keeps it from 10 when that's taste.

## One screen

**Read:** `DESIGN.md`. Then the law headings of all six domain guides — enough to know which laws exist and cite them by id: `grep -n '^### `' <keyline>/domains/*/guide.md`. Read a law's full text only for the two or three domains where the screen's biggest problems sit, after step 3 has found them: `awk '/^## /{p = /^## Laws/} p' <keyline>/domains/<domain>/guide.md`. A screen audit ranks a few changes; it doesn't need every law in full.

**Steps:**

1. **Look at it.** Render it if you can — the running app, a preview, a screenshot through whatever browser tool you have — at a desktop and a phone width, in each theme. Read the code too, for what rendering hides (states, focus, reduced motion). If nothing can be rendered, say the audit is from code alone. With a headless Chrome and no other tool, `--screenshot --window-size=1440,900` shoots a page; dark mode needs the page's own theme switch (its `data-theme` or class) set in the URL or DOM, because Chrome's `--blink-settings` flag only gives light reliably. When it renders, measure it three ways, together, as evidence rather than as the read:
   - `npx trykeyline audit --base <url> --quick --smoke --routes <path>` shoots the page at both widths, lists what it measured (contrast, names, targets, sizes, slop), and tries what a reader would do there (dead clicks, broken links, stuck states), all in one `keyline-report/`. A starting score without the smoke test misses the caps the controls hold. When that folder holds another run, pass `--out keyline-report/<screen>`, and use that folder in every later step.
   - `node <keyline>/scripts/check.mjs --root <project root> --json <the screen's files>` adds the detector's findings with file and line.
2. **Name what the screen is for and who reads it**, in one sentence. Everything below is measured against it.
3. **Read it as its reader would, in order:** what the eye lands on first, second, third — and whether that order matches what matters. Then how it groups, what competes, what's missing, what's noise.
4. **Tie each problem to a law**, by its id (`layout.sections-show-their-boundaries`), so the fix is a rule rather than a taste. Then mark its kind (**Fix, optional or question**). Where a named UX law explains *why* the reader feels it, name that too (`layout.targets-fit-the-pointer`, Fitts's law) — it tells the owner the problem is about people, not preference. The names, and where Keyline holds each, are in `commands/ux-laws.md`.
5. **Score it**, as **The score out of 10** says: the anchor first, then the caps, each with its owner. Write both scores into `<report dir>/findings.json` (`score`, `designScore`, `scoresDraft: false`) and re-render it with `npx trykeyline report <report dir>`.

**Report:**

- **The read** — two or three sentences: what the screen gets right, and the one thing that most undercuts it.
- **Changes, most important first** — at most five, all fixes. Each: what's wrong, as the reader feels it; the law; the evidence where there is a measurement (a ratio, a size, a `file:line`); the fix in a sentence, in the project's names; and the command that makes it (`/keyline layout`).
- **Optional and questions**, after the changes, one line each: an optional change with its line on why it's a choice, a question with what each answer does.
- **Keep** — what's working and shouldn't be touched by the fixes.
- **Score**: the design score and the ship score (`7 design · 6 ship`), the anchor's words, and each cap holding them down, with its owner.
- **To reach 8–9** — as **The score out of 10** says.

Don't pad to five. Don't list what's fine as a problem to fix. The report folder is the plan's input (`commands/plan.md`), not something to hand over: the HTML report is the whole product's.

## The whole product

**Read:** `DESIGN.md`; `system/reports.md` (the target, the two ways to drive a browser, the report format); `system/workers.md`. The domain guides are read by the step 3 judges, one domain each, not by you.

**Areas.** When `## Profile` lists areas, judge each page by its own: the runner writes each page's `preset` (and `area`) into `findings.json`, from its source file or its route. A marketing page on `expressive` is held to that preset's dials, not the product's.

**Pages beside their siblings.** The runner records each page's look as rendered (fonts, sizes, weights and the h1; text and surface colours; corners, gaps, insets and the reading width) and compares it with its siblings: the pages in the same area and the same section (`/docs/*`), or, for a top-level page, the other top-level pages. The home page is compared with nothing. A value a page uses again and again that none of its siblings use comes back as `type/stray-page`, `color/stray-page` or `layout/stray-page`, a note with the stray values and the siblings named. Look at the page beside one sibling before judging: a stray that's a mistake goes to the domain's command; a page that is a different kind of thing (a pricing table among articles) is the user's call, and if they say so it becomes an area in `DESIGN.md` or a kept decision, never a fix. A kept stray covers that domain on that page from then on, whatever strays later, so prefer an area when the page's difference is its job.

**Steps:**

1. **Find the target** (`system/reports.md`, `## The target`). Without anything to render, say the audit is from code alone and skip to step 3.

2. **Measure every page.** With Keyline's runner:

   ```sh
   npx trykeyline audit --base <url> --root <project root> [--title "<product>"]
   ```

   It finds the pages (router files, sitemap, crawl), visits each at desktop and phone in light and dark, and measures inside the rendered page:
   - **Accessibility:** controls with no name, images with no alt, missing landmarks, `lang` and headings, tap targets under 24px.
   - **Contrast:** every run of text against what's actually behind it, in each theme.
   - **Layout:** sideways scroll on a phone, text cut off.
   - **Type:** the sizes and weights actually rendered, text under the preset's readable floor (12px, or 11px under `product`: `domains/type/guide.md`, `## Dials`), lines too long.
   - **Copy:** placeholder text, interjections, "we" in errors, vague labels.
   - **AI slop:** stock phrases, placeholder brands, gradient headlines, purple gradient panels, glass everywhere, emoji bullets, eyebrows on every heading, grids of identical boxed cards.

   It adds the detector's findings from the source with file and line, drafts a score per domain, and writes `keyline-report/`. Pages are shot with reduced motion so they show their settled state; pass `--motion` to audit a first visit as it plays. A page behind sign-in, or a route that needs an example ID, follows `system/reports.md`.

   **With the agent's own browser instead** (`system/reports.md`), visit the same pages at the same widths and themes: `npx trykeyline probe audit` prints the runner's checks as one expression for its JavaScript evaluation (pass `--arg '{"viewport":"phone","theme":"dark","firstPass":false}'` for each later pass; it fetches no browser). Then run the detector (`node <keyline>/scripts/check.mjs --root <project root> --json`) and add its findings.

3. **Read what the machine can't.** One judge per domain (all six unless the user narrows it), each with an audit ledger (`system/workers.md`, **In the whole-product audit**). Each judge reads its guide's `## Auditing existing code` and `## Checklist`, and the Glass guide's under preset `glass`. It opens the screenshots in `keyline-report/shots/` and the code, and judges:
   - hierarchy, and what the eye lands on first;
   - grouping, and whether a box should exist at all;
   - one style per kind of thing (one table style, one chip shape);
   - states: empty, loading, error, long text and none (`domains/patterns/states-and-notifications.md`, `patterns.slow-work-says-so`, `patterns.input-is-forgiving`);
   - whether the copy keeps one voice (`patterns.one-voice`);
   - whether the page looks designed for its reader or assembled from a template.

   Each judge answers every rule in its ledger and adds each problem to the ledger's `findings` (format in `system/reports.md`). When all six pass `ledger.mjs check`, `ledger.mjs merge` adds them to `findings.json`, as `system/workers.md` says. A finding has its `kind` (**Fix, optional or question**), the domain, a rule id of your own (`layout/hierarchy`, `states/empty-missing`, `slop/template-feel`), the law, the page, a `selector` for the element whenever there is one (`system/reports.md` says why), and a `shot` and `box` when you can point at it. Where a UX law explains why the reader feels it, name it in `detail` (`commands/ux-laws.md`).

4. **Judge the machine's findings too.** A measurement is a lead, not a verdict. A finding that is right by the numbers but wrong for this product gets `status: "dismissed"` with the reason in `detail`. Examples: an uppercase eyebrow under the `expressive` preset, which allows them; small text inside an illustration; a tap target the user has signed off. Never dismiss a contrast failure on text people read. A finding the report already marks `decided` is kept by a recorded decision: leave it as it is. Then mark each finding's kind (**Fix, optional or question**): the runner marks only dead clicks, so a measured change on the taste table, such as a control edge, comes to you as a fix.

5. **Score each domain** 0–4 and replace the draft in `scores`:

   | Score | Means |
   |---|---|
   | 4 | Every law holds; nothing to report |
   | 3 | Small strays — a handful of one-off values, nothing a reader would notice |
   | 2 | A law broken in a way a reader feels — a hierarchy inversion, a failed contrast tier, a box around everything |
   | 1 | Several laws broken across templates; the domain isn't working as a system |
   | 0 | No system: values typed inline, nothing on a ladder |

   Then **settle both scores out of 10**, `score` and `designScore`. The runner drafts them as 2 + 2 × the mean of the domain scores, so all 3s is 8, held under their caps. Move each by judgement within **The score out of 10**, never above a cap. Set `scoresDraft` to `false`. The report shows both scores above the domain table, with the caps holding them and, when an earlier run in the same folder covered the same pages, the trail (`6 → 7.5 → 8.5`). A score settled above its caps is flagged there.

6. **Write the summary**, `summary` in `findings.json`: one paragraph a person reads first, written as the one-screen read is, for the whole product. Say what a visitor feels, the three things that matter most, what's working that the fixes shouldn't touch, and the order to fix in (usually the lowest score first, unless a law in another domain blocks it).

7. **Render and hand over:**

   ```sh
   npx trykeyline report keyline-report
   ```

   Look at `index.html` yourself before giving it to the user; publishing it and `.gitignore` follow `system/reports.md`.

**Report** in chat, kept short; the detail is in the report. Give:
- the summary paragraph;
- both scores, with the caps holding them down and their owners, and the domain table;
- the worst five findings, one line each with evidence and law;
- **To reach 8–9**;
- the path to (or link for) the report.

**No `DESIGN.md` yet** (stage 1 of the flow in `SKILL.md`): audit from the code. Both targets run as written. Choose the preset the reader points to (`system/presets.md`) and say which you assumed and why. The detector has no preset to read, so its preset rules fall back to their neutral verdicts; judge those findings, and score the dials, against the preset you assumed. The score out of 10 is unaffected: it scores what the reader meets. Skip the write-back: there's no file yet, and `init` records these findings as its open issues.

**Next** (format in `SKILL.md`, `## The flow`): with no `DESIGN.md`, `init`, so the findings are kept and the fixes land in the project's names. With one, below 8: for one screen, `polish` on that screen, or `polish --deep` when it has to ship; for the whole product, `polish --from keyline-report`. At 8 or above, the **To reach 9** change's own command, or `audit` on a screen no report has covered.
