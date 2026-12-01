# Iterating on feedback

A product UI is mostly finished in review, not in the first build. The feedback that arrives is small and specific, and most of the work is applying it everywhere it reaches. This file is how Keyline works with a user across rounds: what a request changes, how far a change reaches, how it's checked, and how structure is settled before it's styled.

## One step at a time

Most product feedback is one step: "one step lighter", "25% smaller", "to 16px". Make exactly that change, at the size asked, on the existing ladder — never a re-picked scale — then sweep everywhere the rule reaches, report what moved, and record it under `## Decisions`.

| Feedback | Change | Not |
|---|---|---|
| "One step lighter" | Once it is settled as weight (below): the next weight down on the existing ladder, for that role, everywhere the role is used | Re-picking the weight scale, or a paler colour |
| "Make it 25% smaller" | Scale that role by 0.75 and snap to the nearest step | Fitting more per row (`layout.fork-on-interaction-not-arrangement`) |
| "Bring the title to 16px" | That role to 16px, everywhere the role is used | That one instance |
| "Too cluttered" | Spacing and grouping first (`layout.space-groups`) | Colour or type |
| "Not symmetric" | Match the sibling that looks right | A third variant |
| "Looks heavy everywhere" | Step the weight of each role that reads heavy down one, every element of that role at once, and show the result | A new font, or one screen at a time |

## A request about a role changes the role

**A request about one element is a request about its role** (`patterns.one-role-one-style`). "The card titles are too heavy", said while looking at the board, is about card titles everywhere: the inbox's, the search results', the calendar's.

**Ask only when it is unclear which role, or which property, is meant**, never to narrow a role's fix to one place. "Lighter — the card titles, or the pane title above them?" is a real question: they are two roles, and the answer picks one. "Only on this screen, or everywhere?" isn't: the answer is always everywhere, and asking invites a partial fix. Ask one question, with its options and a recommendation; where both the role and the property are unclear, fold them into that one question.

**"Lighter" names two properties**, a weight step or a paler colour, so ask which, once, recommending weight: "Lighter in weight — 500 to 400 — or in colour? I'd recommend weight." A greyed title is what `color.state-not-colour-alone` rules out ("titles stay in ink"), so colour is right only for text that isn't a title, and only when the user says so.

Where the user does want one place to differ, that place is a new role: name it, record it under `## Decisions`, and give it its own token, so the next sweep doesn't undo it.

## The sweep

A change to a shared rule — a role's size, a weight, a colour job, a spacing step, a component's variant — isn't done when the screen in front of you looks right.

1. **Find every use.** Search for the token, the class, the component and any raw value that should have been the token (a utility size where the role was meant). Raw values are where partial updates hide. For a type role, add the two steps in `domains/type/type-audit.md`, Type steps in the sweep.
2. **Migrate raw values to the role** while you're there, so the next change is one edit.
3. **Walk every route** in the preview harness, light and dark, at a phone and a desktop width.
4. **Inventory after every visual round**: per route, list the type variants, paddings and corners in use. An element that missed the round — the one card still at the old radius — is a bug to fix before reporting.
5. **Report what moved**, one line each, and what you deliberately left:

```
Card title weight 600 → 500 (role `type.card-title`):
- Board, list, inbox, search results: updated via the role
- Calendar event chips: were a raw semibold class, migrated to the role
- Dashboard figures: left at 600 — figures are a different role, not titles (say if you want them lighter)
```

6. **Ask before calling a page done.** Pages the owner has said are theirs are left alone, even when the sweep would touch them; list them in the report instead.

## The decision log

Every decision goes under `## Decisions` in `DESIGN.md`, in the format and with the rules `system/design-md.md` sets.

## Studying a reference

When the owner points at a product they like, study **how it structures information**, not how it looks:

| Look at | Note |
|---|---|
| Icons | Where they appear and where they don't — beside navigation items but not menu items? On buttons or only in toolbars? |
| Tags and chips | What gets one and what is plain text |
| Tables | Frame or none; header treatment; row height; what's in the first column; where row actions live |
| Boxes | What is a card, what sits on the page, what is grouped by space alone |
| Alignment | What lines up with what — titles with table edges, icons with text |
| Density | Row heights, gaps, how much fits above the fold |
| Copy | Label length, case, how second lines and empty states read |

Then apply the structure in the project's own tokens. Copying the look imports a second system; copying the structure keeps one. A reference's signature device stays behind when the owner says so.

## Wireframe first

A new page type — a dashboard, a settings area, a board — starts as a wireframe: boxes and words, no colour, shareable as a link or an image. It settles what's on the page and in what order, which is the expensive argument, before any styling makes it costly to change. Keep the wireframe beside the build until the page ships. What a dashboard's wireframe must settle: `domains/patterns/dashboards.md`.

**A structural choice is shown, not made.** Where the layout could go two or three ways, render the concepts side by side and ask which; never pick one silently.

## The preview harness

The real app, on mock data, with every route reachable and no backend:

- **A data layer the app already calls**, swapped at the boundary — a mock adapter, a request interceptor, or fixtures behind the same hooks — never a fork of the components.
- **Fixtures that cover the states**: empty, one item, many, very long names, every status, an error, a slow response. A switch per state lets a review jump to it.
- **A route index**: one page listing every route and state, so a sweep can visit all of them in order.
- **Typed against the real models**, so the harness breaks at build time when the data shape changes rather than drifting quietly.
- **Signed in by default** with a demo identity, and sign-out returning to the sign-in screen, so the auth screens are reviewable too.
- **An "act as another role" switch**, so a hand-off can be followed from both sides (`patterns.handoff-names-who`). It is a prototype-only tool, never a shipped feature.

With it, a whole-product sweep or a rendered audit takes minutes instead of needing a staging account and real data.
