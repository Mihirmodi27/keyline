# `/keyline plan`

The page the user approves before `polish --deep` changes anything: the plan (`commands/polish.md`, **The plan**), with its fixes, optional changes and questions, and a before and after sample screen for each change. `polish --deep` makes one after its critique; run alone, `/keyline plan` makes one from the last critique of the target. Fast polish and the refining commands plan in chat instead.

## Inputs

- **The critique's report folder**, `keyline-report/` unless the critique wrote elsewhere: its `shots/`, and `findings.json` with the ship score (`score`), the design score (`designScore`) and the findings behind every cap, each cap with its owner (`commands/audit.md`, **Caps**). With no critique of this target, or one without a smoke test or both scores, run the critique first (`commands/audit.md`, **One screen**).
- **`DESIGN.md`**: the domains' sections and `## Decisions`. A change never undoes a decision, and an optional change a decision already answers isn't offered again (`commands/polish.md`, **Remembered answers**).

## Sample screens

Made on a scratch copy of the project, never on the project itself:

1. A git worktree when the working tree is clean (`git worktree add <scratch> HEAD`). Otherwise a copy that leaves out `node_modules`, build output and `.git`.
2. Apply the proposed changes there.
3. Serve it on another port with the project's own script, or with `--serve <dir>` for static files.
4. Shoot it: `npx trykeyline capture --base <scratch url> --routes <routes> --out <report dir>/plan/after`.
5. Take the before shots from the critique's own `shots/`.

Each change a reader can see has a `before` and `after`, naming a shot relative to `plan/` (`../shots/…`, and `after/shots/…` as capture wrote it), and a `box` in CSS pixels that crops it to the change, as the report crops a finding. Remove the scratch copy once the plan is approved or dropped.

## Writing it

Write `<report dir>/plan/plan.json`:

```json
{
  "version": 1,
  "kind": "plan",
  "title": "Overview",
  "target": "/",
  "base": "http://localhost:4321",
  "now":   { "design": 5, "ship": 4 },
  "after": { "design": 8, "ship": 7 },
  "changes": [
    {
      "id": "c1",
      "title": "One readable quiet tier",
      "domain": "color",
      "law": "`color.contrast-holds-on-the-worst-ground`",
      "points": 1,
      "lifts": "cap 6",
      "detail": "--text-3 3.55 → 4.91:1 on the page; every caption, axis label and 'vs prior' line.",
      "evidence": "3.55:1 → 4.91:1",
      "files": ["styles.css"],
      "before": { "shot": "../shots/index--desktop-light.png", "box": { "x": 40, "y": 200, "w": 600, "h": 180 } },
      "after":  { "shot": "after/shots/index--desktop-light.png", "box": { "x": 40, "y": 200, "w": 600, "h": 180 } },
      "status": "proposed"
    },
    {
      "id": "c2",
      "title": "A reduced-motion branch for the chart reveal",
      "domain": "motion",
      "law": "`motion.reduced-motion-substitutes`",
      "points": 0,
      "lifts": "cap 7",
      "visible": false,
      "detail": "The bars fade in instead of growing when reduced motion is on.",
      "files": ["Chart.tsx"],
      "status": "proposed"
    },
    {
      "id": "c3",
      "kind": "optional",
      "title": "Panels flat, no shadow",
      "domain": "depth",
      "law": "`depth.card-is-one-object`",
      "points": 0,
      "why": "Shadowed panels are a valid style; flat reads calmer in a product.",
      "detail": "The three settings panels keep their edge and lose the shadow.",
      "files": ["Panel.tsx"],
      "before": { "shot": "../shots/index--desktop-light.png", "box": { "x": 40, "y": 420, "w": 600, "h": 240 } },
      "after":  { "shot": "after/shots/index--desktop-light.png", "box": { "x": 40, "y": 420, "w": 600, "h": 240 } },
      "status": "proposed"
    }
  ],
  "calls": [
    {
      "id": "k1",
      "kind": "question",
      "title": "Switch workspace",
      "why": "The button does nothing, and it's the only place workspaces would be switched",
      "findings": ["f12"],
      "options": [
        { "id": "wire", "label": "Wire it", "does": "Opens a menu of the workspaces the page already lists" },
        { "id": "honest", "label": "Make it honest", "does": "Removes the button until switching exists" },
        { "id": "keep", "label": "Keep it", "does": "Leaves the button as it is" }
      ],
      "answer": null
    },
    {
      "id": "k2",
      "kind": "question",
      "title": "Bounce-rate alert, fifth in the feed",
      "why": "Nothing broken; a choice about order",
      "cap": 7,
      "findings": ["f15"],
      "options": [
        { "id": "pin", "label": "Pin it above the feed", "does": "Moves the alert to the top of the page", "lifts": true },
        { "id": "keep", "label": "Keep the order", "does": "Leaves the feed as it is", "lifts": false }
      ],
      "answer": null
    }
  ],
  "approved": null
}
```

- A change's `kind` is `fix`, the default when it's left out, or `optional`. An optional change has `points: 0` and no `lifts`, a `why` (its row's line in **What's optional**, below) and, when the row names one, a `standard` (`"WCAG 1.4.11: 3:1 for control boundaries"`).
- A change's `status` is `proposed`, `approved`, `declined` or `done`. The page shows a fix ticked and an optional change unticked until it's `approved`.
- `points` is what a change lifts the score by. A change that clears a cap without moving the score has `points: 0` and the cap in `lifts` (`"cap 7"`); the page shows "Needed for cap 7".
- `visible: false` marks a change the sample screens can't show, such as a reduced-motion branch. It has no `before` or `after`, and the page says "Nothing visible changes".
- A call's `kind` is `question`. It may leave out `cap`, and then it has no score effect and needs its `options`, each saying what it `does`.
- A call's `options` are its answers, each `{ id, label, does, lifts }`, where `lifts` is `true` when the answer clears the cap; a call without a cap leaves `lifts` out. A dead control's are usually `wire`, `honest` and `keep` (`commands/polish.md`, **The plan**), as `k1` above; a call that isn't one gets its own, as `k2`.
- A call's `answer` is one of its option ids, `null` until answered.
- `after` is the scores once the fixes land and the questions are answered. Optional changes don't count in it. It counts a call with a `cap` as holding it while its answer is `null` or an option with `lifts: false`, and never sits above a cap the plan leaves standing.
- `approved` is the ISO date the user approved, `null` until then.

Render it with `npx trykeyline plan <report dir>`, which writes `plan/plan.html`, needs no browser, and names any field it can't read. The page shows the three kinds as three groups in this order, each heading with its count: Fixes, Optional and Questions (`Fixes · 11`). Look at the page yourself before showing it.

## What's optional

A change is optional when it changes how the design looks, not whether a reader can use it. This table is the list, read by both modes of polish (`commands/polish.md`, **The plan**) and by the audit when it marks its findings (`commands/audit.md`, **Fix, optional or question**). A change of one of these kinds goes on the plan as optional, with its row's line in `why`:

| The change | From | Why it's a choice |
|---|---|---|
| Surface treatment: shadow or flat panels | `layout.sections-show-their-boundaries`; `depth.card-is-one-object` (a section panel is `elevation.flat`) and the depth dial "Section panel framing" | Shadowed panels are a valid style. Flat reads calmer in a product, but either can be right for the design |
| How the current item is marked: a tint, a rule or weight | `color.one-current-item` and the colour dial "Current location" | Each one shows the reader where they are. Which one fits is the theme's choice |
| Navigation an existing design draws in its brand colour | `color.one-hue-acts` and `color.keep-the-brand` | The owner chose it, and it does a job. Moving it to neutral is how a new system would do it, not a repair |
| Decorative containers, such as logo tiles | `depth.card-is-one-object` (an icon never sits in its own tile) | A tile adds a box but hides nothing from the reader. Whether the design wants it is taste |
| Ornament, such as a dialog's icon | `patterns.one-role-one-style` (every dialog is the system's dialog) | Some people like icons. It changes the look, not what the dialog says |
| How strongly controls are edged | `color.contrast-holds-on-the-worst-ground` (an edge a user must see to operate a control) and `border.control` (`system/roles.md`) | It depends on the theme. Standard: WCAG 1.4.11 asks 3:1 for control boundaries, so the plan names it in `standard` and the choice is made knowing it |

**Anything a reader is stopped by is never optional**, whatever row it seems to fit. These are always fixes:

- text below its floor;
- a target too small or out of reach;
- a control that lies;
- lost work with no undo;
- the system contradicting itself: stray sizes, weights, raw colours.

Only these rows are optional. Any other law gives a fix.

## Showing it

When the agent can publish pages (an artifact, a doc), publish `plan.html`; otherwise give its path. In the chat beside it: both scores now and after the fixes, the optional changes by name, each question with its answers, and any cap owned `app`. Then wait for the answer.

## Recording the answer

The user answers in the chat:

- **Approve all:** every fix `approved`, and the optional changes the user names ("all, and flat panels"); the other optional changes `declined`. Each call's `answer` as given, and `approved` set to today's date.
- **Approve some:** the fixes and optional changes they chose `approved`, the rest `declined`, and `approved` set.
- **Send back:** change the plan as asked, shoot again what moved, and show the page again. Nothing is approved.

Write the answers into `plan.json`, set `after` from the calls as answered, and render the page again, so it records what was agreed. An optional change the user answered in words, yes or no, also goes under `## Decisions` (`commands/polish.md`, **Remembered answers**). A call with a cap, answered with an option that doesn't lift it, marks its findings `accepted` in `findings.json`. Then implementation makes the `approved` changes and nothing else, marking each `done` as it lands.

## Without a browser

Never skip the plan. With nothing to render, the critique left no report folder: write the plan to `keyline-report/plan/plan.json` all the same, with the scores from the code alone. The page has no sample screens: leave out `before` and `after`, and say plainly in the chat that the changes are described, not shown. The fixes, the optional changes, the questions and the scores still go on it, and it still waits for approval.

## Scope

One screen by default, the one the critique covered. The whole product gets a plan page per screen, each from that screen's own critique folder (`--out keyline-report/<screen>`), or, from a whole-product audit, one page for every screen, with each change's `title` led by its page (`/settings: one readable quiet tier`).

**Next** (format in `SKILL.md`, `## The flow`): the approval, as the question: approve all, choose changes, or send it back. Run alone, once approved: `polish --deep` on the target, which makes the approved changes (`commands/polish.md`, **Deep**).
