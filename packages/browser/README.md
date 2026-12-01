# trykeyline-browser

The browser half of [Keyline](https://github.com/Mihirmodi27/keyline): the audit, the smoke test, the walk and report under them, and the plan page. It lives in its own package so `trykeyline` and the skill it installs stay small and never pull in Playwright.

You don't install it by hand. `npx trykeyline audit|smoke|pages|capture|report|plan|probe` runs this package at the same version, fetching it the first time:

```sh
npx trykeyline audit --base http://localhost:3000
npx trykeyline audit --base http://localhost:3000 --smoke   # the smoke test's findings in the same report
npx trykeyline smoke --serve dist
npx trykeyline plan keyline-report            # keyline-report/plan/plan.json → plan.html
npx trykeyline plan keyline-report --inline   # the same page, its screens embedded, to publish or attach
npx trykeyline probe audit     # the audit's page checks as one expression, for your own browser tool
```

An audit drafts two scores out of 10. The **ship score** (`score` in `findings.json`) is held under every cap the evidence sets; the **design score** (`designScore`) only under the caps polish can lift. Each cap says who can lift it: polish, your call (a dead click, a broken link, a console error, or a finding you chose to keep), or a running app (a page behind sign-in with no test account).

`plan` checks `plan/plan.json` in a report folder and renders `plan/plan.html` beside it: the scores now and after, the changes ranked by points with before and after screens cropped to each change, and the calls only you can make, with the ship score they allow. It exits 2 and names each field when the JSON doesn't hold. The page is static; you answer in the chat.

Playwright is an optional peer. It's used from your project when it's there; otherwise it's installed once into `~/.cache/keyline` (or `$KEYLINE_CACHE`), and drives your installed Chrome.

MIT licence.
