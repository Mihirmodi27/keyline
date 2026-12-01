# Walking a running product, and the report

The commands that look at a product as a reader meets it (`audit`, `smoke`) share one machinery: find the pages, visit each at desktop and phone width in light and dark, measure, and write every finding to one report. This file is that machinery; each command says what it measures.

## The target

A walk needs a running product. In order of preference:

1. **A URL the user named**, or the dev server already running (check the project's `package.json` scripts and any `.claude/launch.json`; look for a listening localhost port before starting one).
2. **Start the dev server** with the project's own script, in the background, and wait for it to answer.
3. **A static folder** (plain HTML, a build output): `--serve <dir>` serves it on a free localhost port.

Reading a production page is fine; what may write, and on which hosts, is `commands/smoke.md`, `## Safety`.

## Two ways to drive the browser

**The agent's own browser, when it has one.** Claude's browser tools, a Playwright MCP, Chrome DevTools MCP: open each page, take screenshots, run the command's checks with the tool's JavaScript evaluation, and write `findings.json` by hand in the format below. Then render it:

```sh
npx trykeyline report keyline-report
```

This path sees what the user sees (their sign-ins, their cookies) and installs no browser.

**Keyline's runner, otherwise.** The browser commands come from a second package, `trykeyline-browser`, which `npx trykeyline` fetches the first time. It loads Playwright from the project, or installs it once into `~/.cache/keyline`, and drives the installed Chrome (Playwright's Chromium if there's none):

```sh
npx trykeyline pages   --root . --base http://localhost:3000      # what will be visited
npx trykeyline capture --root . --base http://localhost:3000      # visit, shoot, report
npx trykeyline capture --serve dist                               # a static build
```

`capture` alone records only what any page load shows: pages that fail or answer 4xx/5xx, uncaught exceptions, console errors, failed requests. The commands add their own measurements on top. Ask before the first install if the user hasn't run Keyline's browser tools before; it is one `npm install` into a cache, not into their project.

## Finding the pages

`pages` merges three sources: the router's own files (Next app and pages routers, SvelteKit, Astro, Nuxt, Remix and React Router file routes, React Router route objects, plain `.html`), the running site's `/sitemap.xml`, and a crawl of its links. The walk also follows links each page renders, so a client-side app's pages are found.

A route with a parameter (`/projects/[id]`) is visited only with an example. The runner uses one when the crawl met a matching URL; otherwise list it, and ask the user for an example ID or pass the URL in `--routes`. Pages behind sign-in need a session: with the agent's browser, use the user's; with the runner, ask for test credentials from an environment variable, never in chat.

## The report

Every run is a folder, `keyline-report/` by default (`smoke-report/` for the smoke test):

```
keyline-report/
  findings.json   the run
  index.html      rendered from it: totals, scores, filters, each finding with a crop of its screenshot and the element outlined
  shots/          one PNG per page × viewport × theme
  smoke/          a one-screen critique's smoke test, its findings added to findings.json
  plan/           the plan page: plan.json, plan.html, and after/, the sample screens shot on a scratch copy
  round-N/        a fresh score after a round of polish, compared with the round before, with its own plan/ when one follows
  <screen>/       a one-screen critique made beside another run, with its own smoke/, plan/ and rounds
  passes/         one ledger per domain pass (`system/workers.md`)
```

`plan.json`'s format, and how the page is made and rendered, are in `commands/plan.md`.

Add `keyline-report/` and `smoke-report/` to `.gitignore` unless the user wants reports committed. When the agent can publish pages (an artifact, a doc), offer to publish `index.html`; otherwise give its path.

### findings.json

```json
{
  "version": 1,
  "kind": "audit",
  "title": "Lumen",
  "base": "http://localhost:3000",
  "root": "/path/to/project",
  "started": "2026-11-08T10:00:00Z",
  "finished": "2026-11-08T10:06:00Z",
  "scores": { "type": 3, "color": 2, "layout": 2, "depth": 3, "motion": 4, "patterns": 2 },
  "score": 6,
  "designScore": 6,
  "history": [5],
  "summary": "One paragraph a person reads first: what a visitor feels, the three things that matter most.",
  "pages": [
    { "route": "/settings", "url": "http://localhost:3000/settings", "title": "Settings", "status": 200,
      "shots": { "desktop-light": { "path": "shots/settings--desktop-light.png", "width": 1440, "height": 3120 } } }
  ],
  "findings": [
    {
      "id": "f1",
      "kind": "fix",
      "domain": "color",
      "rule": "color/contrast",
      "law": "color.contrast-holds-on-the-worst-ground",
      "severity": "error",
      "title": "Timestamps fail contrast",
      "detail": "What's wrong, what the reader feels, what to do.",
      "evidence": "3.55:1, needs 4.5:1",
      "page": "/settings",
      "viewport": "desktop",
      "theme": "light",
      "shot": "desktop-light",
      "box": { "x": 1010, "y": 1060, "w": 120, "h": 18 },
      "selector": ".feed-time",
      "file": "src/components/Feed.tsx",
      "line": 42,
      "fix": "/keyline color",
      "status": "open"
    }
  ]
}
```

Only `rule` and `title` are required. `box` is in CSS pixels on the full-page screenshot named by `shot` (the element's `getBoundingClientRect()` plus the page's scroll offset); the report crops round it and outlines it. A finding's `kind` is `fix`, `optional` or `question` (`commands/audit.md`, **Fix, optional or question**); a finding without one, or one from an older report that names its run's kind there, is a fix. A smoke finding adds `steps`, the actions that reproduce it, in order. `status` is `open`, `accepted`, `dismissed` or `fixed`: a person or the auditing agent sets the first three, and `/keyline polish --from <dir>` works on what is open and marks what it fixed. `accepted` is a question that carries a cap, answered Keep it (`commands/audit.md`, **Caps**). `owner`, `"call"` or `"app"`, overrides who can lift the cap a finding holds (same section). The report leaves dismissed and fixed findings out of its counts. A finding a recorded decision keeps (`.keyline/decisions.json`, written by `npx trykeyline keep`) is `dismissed` with `decided` (the decision's id), `reason` and `by`; every write and render sets these from the file, so a decision dropped since reopens the finding, and the report lists kept findings apart with their reasons. A finding on a page carries a `selector` whenever there is an element, since that is what matches it across runs and to a decision. `scoresDraft: true` marks scores drafted from the measurements and not yet reviewed; the report says so beside them. `score` is the ship score out of 10 and `designScore` the design score (`commands/audit.md`, **The score out of 10**). The audit drafts both, the agent settles them, and the report headlines both with the caps that hold them down, each cap with its owner, flagging a score settled above them. `history` holds earlier runs' scores over the same pages, oldest first. An audit's pages carry `look`, what the page was measured to use (each font, size, weight, text and surface colour, corner, gap and inset with how many elements use it, the h1, the reading width), which the sibling comparison reads, and `siblings`, the pages it was held against; a `*/stray-page` finding has no `selector`, so it is matched by its rule and page, and a later run counts it fixed only if it held that page against its siblings again. A re-audit into the same folder carries it, and so does `report --compare` between two audits.

**Domains**: `type`, `color`, `layout`, `depth`, `motion`, `patterns` (the six passes), plus `a11y`, `copy`, `states`, `slop` (audit), `flow` (smoke), `runtime` (any walk) and `visual` (a comparison, below). **Severity**: `error` is broken for someone (unreadable, unreachable, does nothing, crashes); `warning` is a law broken in a way a reader feels; `info` is worth knowing.

### Writing good findings

- **One finding per problem per page.** The same missing label on twelve rows is one finding with the count in `evidence`; the same bug on every page is one finding per page, so the report can be filtered by page.
- **Measure, then say what it means.** `evidence` holds the number; `title` and `detail` say what a reader meets: "Timestamps are too faint to read in daylight", not "contrast 3.55".
- **Point at the source** when it can be found (`file`, `line`): grep for the selector's class or the text.
- **Name the fix**: the refining command that owns it, or the exact change when it's one line.

**Comparing with an earlier run**, and the detector's baseline for CI: `system/compare.md`. Read it only when the user asks what changed, or sets up a baseline.
