# `/keyline plan`

The page the user approves before anything in the project changes: the changes that reach the target, ranked by the points they lift, each with a before and after sample screen, and the calls only the user can make. `polish` makes one after its critique (`commands/polish.md`, step 4), and so does a refining command run on its own (`commands/refine.md`, step 3). Run alone, `/keyline plan` makes one from the last critique of the target.

## Inputs

- **The critique's report folder**, `keyline-report/` unless the critique wrote elsewhere: its `shots/`, and `findings.json` with the ship score (`score`), the design score (`designScore`) and the findings behind every cap, each cap with its owner (`commands/audit.md`, **Caps**). With no critique of this target, or one without a smoke test or both scores, run the critique first (`commands/audit.md`, **One screen**).
- **`DESIGN.md`**: the domains' sections and `## Decisions`. A change never undoes a decision.

## What a plan holds

**Changes**, ranked by the points they lift toward 8–9, highest first. Each one:

- is tied to a law (`color law 3`), with its evidence (a ratio, a count, a `file:line`) and the files it changes;
- says in `detail` what the reader will see, in the project's names;
- names in `lifts` the cap it clears, when it clears one;
- has a before and after sample screen (below).

Only a law puts a change on the plan. A change that moves a dial off the preset, or knowingly breaks a law, says so in its `detail`: approving it is the user's agreement, and it goes under `## Decisions` when it's made. Hold the changes that reach the target and no more. The rest of what the critique found waits for the next plan.

**Calls**, one for every cap owned `call`. Each names the control or flow, why it holds the score, the cap, and the findings behind it. The page explains all three answers:

| Answer | What polish does | Ship score |
|---|---|---|
| **Wire it** | Builds the smallest real behaviour: a link to a page that exists, a menu from data the page already has | Cap lifted |
| **Make it honest** | Removes the control, or disables it and says why: a patterns law 14 fix | Cap lifted |
| **Keep it** | Leaves it, and marks its findings `accepted` | Cap stays, named "by your choice" |

A cap owned `app` is neither a change nor a call. Say in the chat beside the page what would lift it: a running app, or a test account.

A refining command run on its own plans its own domain's changes. Only `patterns` carries calls, since Make it honest is a patterns fix; the others leave `calls` empty and name in the chat the calls that hold the ship score.

**Scores.** `now` is the critique's design and ship score. `after` is where the plan reaches with the calls as answered, a call not yet answered counting as Keep it. It never sits above a cap the plan leaves standing.

## Sample screens

Made on a scratch copy of the project, never on the project itself:

1. A git worktree when the working tree is clean (`git worktree add <scratch> HEAD`). Otherwise a copy that leaves out `node_modules`, build output and `.git`.
2. Apply the proposed changes there.
3. Serve it on another port with the project's own script, or with `--serve <dir>` for static files.
4. Shoot it: `npx trykeyline capture --base <scratch url> --routes <routes> --out <report dir>/plan/after`.
5. Take the before shots from the critique's own `shots/`.

Each change's `before` and `after` name a shot relative to `plan/` (`../shots/…`, and `after/shots/…` as capture wrote it), and a `box` in CSS pixels that crops it to the change, as the report crops a finding. Remove the scratch copy once the plan is approved or dropped.

## Writing it

Write `<report dir>/plan/plan.json`:

```json
{
  "version": 1,
  "kind": "plan",
  "title": "Overview",
  "target": "/",
  "base": "http://localhost:4321",
  "now":   { "design": 5, "ship": 5 },
  "after": { "design": 8, "ship": 8 },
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
    }
  ],
  "approved": null
}
```

A change's `status` is `proposed`, `approved`, `declined` or `done`. A call's `answer` is `null`, `"wire"`, `"honest"` or `"keep"`. `approved` is the ISO date the user approved, `null` until then.

Render it with `npx trykeyline plan <report dir>`, which writes `plan/plan.html`, needs no browser, and names any field it can't read. Look at the page yourself before showing it.

## Showing it

When the agent can publish pages (an artifact, a doc), publish `plan.html`; otherwise give its path. In the chat beside it: both scores now and after, each call as a question, and any cap owned `app`. Then wait. Nothing in the project changes until the user answers.

## Recording the answer

The user answers in the chat:

- **Approve all:** every change `approved`, each call's `answer` as given, and `approved` set to today's date.
- **Approve some:** the changes they chose `approved`, the rest `declined`, and `approved` set.
- **Send back:** change the plan as asked, shoot again what moved, and show the page again. Nothing is approved.

Write the answers into `plan.json`, set `after` from the calls as answered, and render the page again, so it records what was agreed. A call answered Keep it marks its findings `accepted` in `findings.json`. Then implementation makes the `approved` changes and nothing else, marking each `done` as it lands. The `patterns` pass carries out the calls answered Wire it or Make it honest.

## Without a browser

Never skip the plan. With nothing to render, the critique left no report folder: write the plan to `keyline-report/plan/plan.json` all the same, with the scores from the code alone. The page has no sample screens: leave out `before` and `after`, and say plainly in the chat that the changes are described, not shown. The changes, the calls and the scores still go on it, and it still waits for approval.

## Scope

One screen by default, the one the critique covered. The whole product gets a plan page per screen, each from that screen's own critique folder (`--out keyline-report/<screen>`), or, from a whole-product audit, one page for every screen, with each change's `title` led by its page (`/settings: one readable quiet tier`).

**Next** (format in `SKILL.md`, `## The flow`): the approval, as the question: approve all, choose changes, or send it back. Run alone, once approved: `polish` on the target, which makes the approved changes (`commands/polish.md`, step 5); for a plan from a refining command, that command again.
