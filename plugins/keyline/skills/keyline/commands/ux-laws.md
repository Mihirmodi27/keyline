# UX laws

The named laws behind what a reader feels, and where Keyline holds each one. `audit` cites a name beside a finding only where it explains why the reader feels the problem: the names are reasons, not a checklist.

| UX law | The reader… | Where Keyline holds it |
|---|---|---|
| Aesthetic-usability | forgives a polished screen, and overlooks its problems in testing | Here: judge the laws, not the polish — a beautiful screen still gets every check |
| Hick's law | takes longer to choose as choices grow | `patterns.few-choices-up-front` |
| Fitts's law | hits big, near targets faster | `layout.targets-fit-the-pointer` |
| Jakob's law | expects this product to work like the others they use | `patterns.form-keeps-its-promise` |
| Miller's law | holds only a few chunks at once | `patterns.few-choices-up-front` |
| Doherty threshold | keeps pace with responses under ≈ 400ms | `patterns.slow-work-says-so`; `motion.never-waits` |
| Proximity | groups what sits close | `layout.space-groups` |
| Similarity | groups what looks alike | `patterns.destructive-looks-alike`; `patterns.one-role-one-style` (one style per device) |
| Common region | groups what shares a boundary | `layout.content-on-the-page` — the quietest boundary that holds, a card last |
| Visual hierarchy | reads in the order size, weight, colour and position set | `type.size-follows-rank`, `type.each-role-owns-a-signal`; `layout.space-groups`; `commands/audit.md`, one screen, step 3 |
| Progressive disclosure | copes when detail arrives on request | `patterns.few-choices-up-front`; `layout.collapsed-content-stays` |
| Recognition over recall | finds seeing easier than remembering | `patterns.input-is-forgiving`; `patterns.reachable-without-a-pointer` (shortcuts shown where the action lives) |
| Von Restorff | remembers the one thing that differs | `color.one-hue-acts`; `motion.hover-keeps-layout`; one primary button (`domains/patterns/forms-and-onboarding.md`) |
| Peak-end rule | remembers the best or worst moment and the end | `patterns.flow-shows-the-end` |
| Goal-gradient | speeds up near the goal | `patterns.flow-shows-the-end` |
| Serial position | remembers the first and last items | `patterns.destructive-looks-alike`; primary destinations first in the shell (layout dials) |
| Tesler's law | shouldn't carry complexity the product can | `patterns.input-is-forgiving` |
| Postel's law | types things in many forms | `patterns.input-is-forgiving` |
| Occam's razor | is served by the fewest parts that do the job | `motion.confirms-a-change`; `patterns.each-fact-once`; `commands/refine.md` |
| Feedback loops | needs to see every action land | `patterns.slow-work-says-so` |
