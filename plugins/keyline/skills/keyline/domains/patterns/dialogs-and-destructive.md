# Dialogs and destructive actions

A dialog stops the work to ask something, and a destructive action can't be taken back. Both are rare in a good product, so both have to be recognised at once when they come: one look for everything that destroys, one dialog for everything that asks, and proof of intent that grows with what is lost.

Applies `patterns.destructive-looks-alike`, `patterns.confirmation-states-the-loss`, `patterns.one-role-one-style`, `patterns.nothing-shown-done-early`, `patterns.labels-name-the-action`, `patterns.interrupt-by-urgency`, `depth.level-follows-behaviour`, `depth.scrim-means-modal`, `color.every-hue-has-a-job`, `color.status-hues-mean-status`, `layout.actions-sit-where-the-eye-is`, `motion.exits-get-out-of-the-way`.

## Rules

### Destructive items come last, apart, with no icon

*Was patterns law 3, in part.*

**Every action that destroys data or ends the session sits at the end of its menu, after a divider, with no icon, in one treatment; the same holds in every place such actions gather.**

| Item | Destructive or session-ending? |
|---|---|
| Delete, Remove from project, Clear history, Revoke access, Leave workspace, Sign out | Yes — one treatment |
| Archive (restorable), Mark as done, Hide | No — ordinary items, ideally with Undo |
| Cancel (an unsaved form) | No — the tertiary button, not danger |

The same rule in each place: Sign out last and alone in the account menu; a "Delete workspace" section last on a settings page, its button the danger zone's (below); Delete at the end of a bulk-action bar, set apart.

→ On the web: `reference/web/patterns/dialogs-and-destructive.md`.

### A destructive row is a danger ground, not danger decoration

**In a menu, a destructive item is a row on the danger tint (`status.danger.bg`) at rest and on the solid danger fill (`status.danger.solid`) with its on-solid text when highlighted; a red icon and a red label on a neutral row is decoration.**

The ground says "this kind of row" before the word is read; red text alone on a neutral row is the coloured paragraph again, and reads as a one-off (`color.every-hue-has-a-job`).

### A danger zone carries its colour

**A section whose actions destroy data carries the danger colour on its heading and frame, so the reader knows what kind of section it is before reading a word; every other section heading stays in the text colour. Its button is the product's secondary button in danger — its label in `status.danger.fg` on `status.danger.bg`, and its edge in danger where the secondary is bordered — and the solid fill (`status.danger.solid`) is kept for the button in the confirmation that does the deletion.**

It is the one heading that takes a hue for its job, and it keeps its red: a danger zone greyed out to match the page has lost its warning. The zone's button only opens the confirmation, so it wears the destructive menu row's resting look rather than the solid fill: the danger sits in full only on the action that does it, and a solid red button among a settings page's quiet ones would be the loudest thing on the page. Following the secondary button choice keeps it one button with a danger tone, never a fourth tier.

### Every dialog is the system's one dialog

**Every dialog, a destructive confirmation included, is the system's one dialog with different contents: the danger sits only on the action that does it, never on a bespoke surface, an icon in a circle, a red heading or extra padding.**

Its surface, edge, shadow and scrim stay the overlay level's (`depth.level-follows-behaviour`), and a confirmation drawn any other way is a second dialog component (`patterns.one-role-one-style`). The danger is on the button, because the button is what does the damage.

### Destructive actions live where the object is managed

**An object is deleted from the place it is managed — its settings, its own menu — never from a switcher, a list of places to go, or beside its most-used action.**

A switcher's names are the most frequent click in the product, so a delete there is the case `patterns.destructive-looks-alike` forbids.

### Proof grows with what is lost

*Was patterns law 4, in part.*

**The proof scale of `patterns.confirmation-states-the-loss` runs in these steps, the same on every screen.**

| Loss | Ask for | Example |
|---|---|---|
| Reversible | Nothing: it acts at once, with Undo where `patterns.confirmation-states-the-loss` places it | Archive a task, move a card, remove a tag |
| One item, irreversible | A dialog; the button repeats the verb | Delete a note |
| Many items, or someone else's work | A dialog that counts what goes ("48 tasks, 12 notes") | Delete a folder |
| An account, a project, a workspace | Type a word to confirm | Delete project, delete account |

If a reversible change's save fails, it rolls back visibly (`patterns.nothing-shown-done-early`).

→ On the web, Undo instead of confirm: `reference/web/patterns/dialogs-and-destructive.md`.

### One type-to-confirm component

**Every large delete uses one type-to-confirm dialog, in which the typed word takes focus, not Cancel, and is matched whatever its case or surrounding spaces.**

The typed word is the guard; focusing it saves a click without weakening it. The reader proves intent, not typing accuracy, so "delete", "DELETE " and "Delete" all match.

→ On the web: `reference/web/patterns/dialogs-and-destructive.md`.

### A confirmation holds open until it's done

**Once confirmed, a destructive dialog shows its progressive label — "Deleting…" — and stays open until the work settles; Escape and a click outside do nothing meanwhile, and a failure is reported in the dialog.**

A dialog that closes on click and fails silently afterwards leaves the reader believing it worked. Where focus goes on close is `depth.scrim-means-modal`'s; how the dialog and its scrim leave is motion's (`motion.exits-get-out-of-the-way`).

### A confirmation names the thing and the loss

**A confirmation's title asks with the thing's name, its body says in plain words what will be lost, and its button repeats the verb.**

> **Delete "Riverside"?**
> Its 48 tasks, 12 notes and every file attached to them will be deleted for everyone. This can't be undone.
> [Cancel] [Delete project]

"Are you sure you want to delete?" hedges and names nothing; the reader has to remember what they clicked. The button reads correctly without the question (`patterns.labels-name-the-action`).

## Checklist

- [ ] Destructive and session-ending items sit last, after a divider, with no icon, in one treatment.
- [ ] A destructive menu row is a danger ground at rest and a solid danger fill when highlighted.
- [ ] A danger zone's heading and frame are in danger, its button the danger secondary; no other heading takes a hue.
- [ ] Every dialog is the system's one dialog; danger only on the action.
- [ ] Objects are deleted where they're managed, never from a switcher.
- [ ] Proof follows the scale; the reversible acts at once, large deletes need a typed word.
- [ ] One type-to-confirm dialog; the word takes focus and matches loosely.
- [ ] A confirmed delete shows "Deleting…" and holds the dialog open until done.
- [ ] Confirmations name the thing, say what is lost, and repeat the verb on the button.
