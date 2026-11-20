# `/keyline plan`

The page the user approves before `polish --deep` changes anything: the plan (`commands/polish.md`, **The plan**), with a before and after sample screen for each change. `polish --deep` makes one after its critique; run alone, `/keyline plan` makes one from the last critique of the target. Fast polish and the refining commands plan in chat instead.

## Inputs

- **The critique's report folder**, `keyline-report/` unless the critique wrote elsewhere: its `shots/`, and `findings.json` with the ship score (`score`), the design score (`designScore`) and the findings behind every cap, each cap with its owner (`commands/audit.md`, **Caps**). With no critique of this target, or one without a smoke test or both scores, run the critique first (`commands/audit.md`, **One screen**).
- **`DESIGN.md`**: the domains' sections and `## Decisions`. A change never undoes a decision.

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
  "after": { "design": 8, "ship": 6 },
  "changes": [
    {
      "id": "c1",
      "title": "One readable quiet tier",
      "domain": "color",
      "law": "color law 3",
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
      "law": "motion law 10",
      "points": 0,
      "lifts": "cap 7",
      "visible": false,
      "detail": "The bars fade in instead of growing when reduced motion is on.",
      "files": ["Chart.tsx"],
      "status": "proposed"
    }
  ],
  "calls": [
    {
      "id": "k1",
      "title": "Switch workspace",
      "why": "Button does nothing; broken before polish ran",
      "cap": 6,
      "findings": ["f12"],
      "answer": null
    },
    {
      "id": "k2",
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

- A change's `status` is `proposed`, `approved`, `declined` or `done`.
- `points` is what a change lifts the score by. A change that clears a cap without moving the score has `points: 0` and the cap in `lifts` (`"cap 7"`); the page shows "Needed for cap 7".
- `visible: false` marks a change the sample screens can't show, such as a reduced-motion branch. It has no `before` or `after`, and the page says "Nothing visible changes".
- A call's `options` are its answers, each `{ id, label, does, lifts }`, where `lifts` is `true` when the answer clears the cap. Left out, they are `wire`, `honest` and `keep` (`commands/polish.md`, **The plan**). Give a call that isn't a dead control its own, as `k2` above.
- A call's `answer` is one of its option ids, `null` until answered.
- `after` counts a call as holding its cap while its answer is `null` or an option with `lifts: false`. It never sits above a cap the plan leaves standing.
- `approved` is the ISO date the user approved, `null` until then.

Render it with `npx trykeyline plan <report dir>`, which writes `plan/plan.html`, needs no browser, and names any field it can't read. Look at the page yourself before showing it.

## Showing it

When the agent can publish pages (an artifact, a doc), publish `plan.html`; otherwise give its path. In the chat beside it: both scores now and after, each call as a question with its answers, and any cap owned `app`. Then wait for the answer.

## Recording the answer

The user answers in the chat:

- **Approve all:** every change `approved`, each call's `answer` as given, and `approved` set to today's date.
- **Approve some:** the changes they chose `approved`, the rest `declined`, and `approved` set.
- **Send back:** change the plan as asked, shoot again what moved, and show the page again. Nothing is approved.

Write the answers into `plan.json`, set `after` from the calls as answered, and render the page again, so it records what was agreed. A call answered with an option that doesn't lift its cap marks its findings `accepted` in `findings.json`. Then implementation makes the `approved` changes and nothing else, marking each `done` as it lands.

## Without a browser

Never skip the plan. With nothing to render, the critique left no report folder: write the plan to `keyline-report/plan/plan.json` all the same, with the scores from the code alone. The page has no sample screens: leave out `before` and `after`, and say plainly in the chat that the changes are described, not shown. The changes, the calls and the scores still go on it, and it still waits for approval.

## Scope

One screen by default, the one the critique covered. The whole product gets a plan page per screen, each from that screen's own critique folder (`--out keyline-report/<screen>`), or, from a whole-product audit, one page for every screen, with each change's `title` led by its page (`/settings: one readable quiet tier`).

**Next** (format in `SKILL.md`, `## The flow`): the approval, as the question: approve all, choose changes, or send it back. Run alone, once approved: `polish --deep` on the target, which makes the approved changes (`commands/polish.md`, **Deep**).
