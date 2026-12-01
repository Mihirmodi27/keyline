# Shell

The shell is the frame every screen of a product sits in: its navigation, the bar across the top, the header that titles each page, the switcher between workspaces or objects, and the account menu. A reader learns it once and uses it all day, so it changes least of anything in the product and has to be right the first time.

Applies `patterns.one-role-one-style`, `patterns.reachable-without-a-pointer`, `patterns.form-keeps-its-promise`, `color.one-current-item`, `layout.rails-share-the-frame`, `layout.one-set-of-edges`, `layout.regions-respond-to-their-own-space`, `layout.every-affordance-has-a-way-back`, `layout.view-choices-reset`, `type.cut-text-reads-in-full`.

## Chosen once

| Choose at init | Options |
|---|---|
| Shell | a sidebar holding every destination · a slim top bar for product-wide pages, with a column per object holding its sections |
| Page actions | at the end of the header bar, as quiet buttons · in the heading row of the section they act on, the header bar keeping the breadcrumb and at most one primary |

## Rules

### Pick the shell from the object model

**The shell follows what the product holds: where pages are flat, one sidebar holds every destination; where every object is a project with sections of its own, product-wide pages sit in a slim top bar and each object gets its own column, with a plain switcher at its top.**

Both are good shells, and products have gone each way, so the choice is made once (the shell choice). Either way there is one navigation surface per level, and every page sits under its own header bar, which titles the page rather than navigating. In the top-bar shell, the bar carries the product's mark, not its wordmark. Improving one screen of an existing product keeps its navigation surface; moving it is a restructure, done only when asked.

### The switcher is a plain list

**A workspace or object switcher lists names, the current one checked, with no tags, no counts and no delete beside them.**

The switcher is for going somewhere. A tag on every row is a fact repeated (`patterns.each-fact-once`), and deleting is done where the object is managed (`domains/patterns/dialogs-and-destructive.md`). Search sits directly under the switcher.

### Navigation appears once

**A destination is reached from one surface: a top bar never repeats the sidebar, and a page never repeats its own navigation entry as a heading.**

A top bar holding the sidebar's links puts a second band of chrome over every screen and splits navigation across two edges. If Home is in the navigation, the page doesn't open on a heading reading "Home"; the header bar's breadcrumb replaces the page title and its description.

### Primary destinations sit flat at the top

**Where the shell is a sidebar, home and the pages used daily sit at its top with no heading and never fold, the rest go under one quiet heading in folders, and nesting stops at one level.**

What is used most sits where the eye starts, and never behind a disclosure. Folders open and close, their state remembered, and the current page's folder is forced open. A small sub-section becomes a tab on its parent page, not a row under it. Where the list of clients or objects is the product, each one sits in the sidebar with its pages nested under it, still one level deep.

### The sidebar's top and foot hold the reader's tools

**Where the shell is a sidebar, its top holds the switcher, search and the product's primary utility, and its foot holds the reader's own controls, gathered in the account menu (theme, language, profile and role: the next rule).**

Destinations sit between them, so the two ends are tools and the middle is places. Search there opens on the palette key (the shortcut map, below).

### Administration and theme live in the account menu

**Administration, theme and the account's own settings sit in the account menu at the end of the navigation, not among the destinations.**

The account at the end of the navigation is a convention readers already look for (`patterns.form-keeps-its-promise`), and administration among daily destinations is a door most readers never use, in the place they look most. Where Sign out sits in that menu: `domains/patterns/dialogs-and-destructive.md`.

### The account menu opens away from its edge

**The account menu is a menu that opens from its trigger toward the open screen: from the sidebar's foot it opens upward, from the top bar it drops down, aligned to the trigger's outer edge.**

Which way it opens follows where the trigger sits, so it never runs off the window or covers the trigger. It's a menu, not a panel: it holds a few places and one action, and closes on the first choice (`depth.level-follows-behaviour`).

### Sidebar groups part by space and their label

**Groups of destinations are parted by space and their group label alone: no rule under a label, none between groups.**

A sidebar is one list read top to bottom; a rule under every label cuts it into boxes. A group label may be set in capitals or sentence case — that is the type guide's label case, not a fault.

### Sidebar rows are dense and read as one list

**Sidebar rows are dense, at the sidebar row height dial, one line each, with the workspace name at the navigation's own size, and a count of zero is hidden.**

A sidebar is scanned, not read, and a workspace name set as a heading turns the top of the list into a title. A count beside an item takes the counts in navigation dial's colour and `type.marks-match-their-text`'s size. It is there to say work waits behind the row, so at zero it goes, rather than standing as a "0": a zero in the accent calls the reader to nothing, a zero in ink is a number on every quiet row, and the collapsed rail has no dot for it either. The row keeps its place; only the count leaves.

A sidebar row, like every one-line slot in the shell (a switcher name, a breadcrumb, a tab), never takes the cut text choice's wrap: where the product wraps elsewhere, these cut by the fade or the ellipsis — the ellipsis unless `DESIGN.md` records the fade, since it is every platform's own cut — and read in full by `type.cut-text-reads-in-full`. One row grown to two lines breaks the rhythm the rest of the list keeps.

### Regions collapse in order

**As room runs out, the inspector goes first, to a sheet over the page; navigation goes last, to an icon rail and then to a sheet; the content never collapses.**

The inspector is detail on the selection, so it can wait; navigation is how the reader leaves, so it stays longest. Both are rails of the shell (`layout.rails-share-the-frame`), each collapsing on its own region's width (`layout.regions-respond-to-their-own-space`).

### An icon rail keeps every icon in place

**Collapsed to an icon rail, the navigation keeps every icon where it was, its labels become tooltips and its counts become dots, and whether it is collapsed is remembered for the reader.**

Icons that jump when the rail collapses make the reader find them again. Collapsed is a preference about the reader, so it persists (`layout.view-choices-reset`); it is toggled by a button and a shortcut. A label shown only as a tooltip opens on focus too (`type.cut-text-reads-in-full`).

### One header bar titles each page

**Every page sits under one header bar holding the breadcrumb at its start, its title set as chrome, and tabs on a row of their own under it; a page uses that title or a heading in its content, never both.**

The bar's title is chrome, so it never counts as the page's top heading: rank starts at the first heading in the content (`type.size-follows-rank`), and the title of an open record or pane is a heading and takes the heading weight. Where the page's own actions go is the page actions choice; at the bar's end, related ones sit together. Its height is the header bar height dial, and its title's size the header-bar title dial: never above 24px unless `DESIGN.md` records otherwise.

### Every crumb is a link

**Every crumb in the breadcrumb is a link, the current page's included, which is marked as the current page; the ancestors sit a tier below it.**

A trail that reads as a path but doesn't move is a row of dead controls, and readers click a crumb to go back up. The current crumb returns to the top of its own page in its first state. The crumbs sit at the nav size, the ancestors in `text.secondary` and the current one in `text.primary`.

→ On the web: `reference/web/patterns/shell.md`.

### The header is the title alone

**A page's header holds its title and nothing that restates it: no date above it, no description line under it, no section title repeating it, and no second copy of the page's primary action.**

Each of those is a line read before the work begins, saying what the reader already knows (`patterns.each-fact-once`). An explainer the reader may need sits beside what it explains (`domains/patterns/copy.md`).

### Page tabs are text on one hairline

**Tabs across a page are text on one shared hairline, the current tab marked by an emphasis rule under it; a segmented control only switches a mode between two or three options.**

A box round every tab turns the row into buttons; a segmented control used for navigation looks like a setting. This pattern owns the tab's mark: the emphasis rule under the current tab, in the layout guide's emphasis line weight, staying put while another tab is hovered (`color.one-current-item`). Whether the current tab's label also takes `weight.strong` is type's weight on the current item dial.

### A context's action shows only in that context

**A global control whose action only applies inside one context appears only in that context.**

An assistant that can only act on an open project, shown on every page, is a button that does nothing on most of them (`patterns.form-keeps-its-promise`).

### Each audience sees only its part

**Where two audiences share a product — a team and the clients it serves — each gets its own portal, and the client's shows state and requests, never the team's working tools.**

A client looking at the operator's controls sees work that isn't theirs and buttons they mustn't press. The portals share every role's one component (`patterns.one-role-one-style`), so a fix in one reaches the other.

### An object opens on its overview

**A working product gives each part its own page and opens an object on its overview, never on an explainer of how the product works or on whichever stage happens to be live.**

A stepper that walks through how the platform works is a demo; once the reader is working, it stands between them and the object every time they open it.

### One shortcut map, shown where each action lives

*Was patterns law 7, in part.*

**Shortcuts come from one map recorded in `DESIGN.md`, and each is shown where its action lives: in its menu item, its tooltip and the palette.**

In a menu item the shortcut sits at the row's end in `text.tertiary`, at the item's size, as plain characters (⌘E), never drawn as key caps. A shortcut nobody can find is not a shortcut, and two maps — one per page — teach the reader that keys can't be trusted. How deep the map goes is the keyboard dial. A product at the product preset's depth starts from:

| Key | Does | Where |
|---|---|---|
| ⌘K / Ctrl+K | The palette: go to, create, run any action by name | Everywhere |
| J / K | Next or previous row or card | Lists and boards |
| Enter / O | Open the focused item | Lists and boards |
| F | Open filters | Lists and boards |
| C | Create in the current collection | Lists and boards |
| Enter | Send | A composer |
| Shift+Enter | New line | A composer |
| Escape | Close the innermost layer only | Everywhere |
| ? | Show the shortcut list | Everywhere |

The letters are a starting set, not a check. A drag's keyboard path is the row menu's "Move to…", opening a list of columns or dates; on a focused card, a key can open it directly.

→ On the web, the key handler and the layer stack: `reference/web/patterns/shell.md`.

## Checklist

- [ ] The shell follows the object model chosen once.
- [ ] The switcher is a plain list: names, current checked, no tags or delete.
- [ ] Navigation appears once; no top bar repeating it, no heading repeating the nav entry.
- [ ] Daily destinations sit flat at the top; the rest in folders; nesting stops at one level.
- [ ] The sidebar's top holds the switcher, search and utility; its foot the reader's controls.
- [ ] Administration and theme live in the account menu, at the end.
- [ ] The account menu opens away from the edge its trigger sits on.
- [ ] Sidebar groups part by space and label alone.
- [ ] Sidebar rows are dense and one line, never wrapping; the workspace name at the nav's size; a zero count is hidden.
- [ ] The inspector collapses first, navigation last, content never.
- [ ] A collapsed rail keeps its icons in place; labels become tooltips, counts dots; the state is remembered.
- [ ] One header bar per page; its title is chrome, at most 24px, never repeated in the content; rank starts in the content (`type.size-follows-rank`).
- [ ] Every crumb is a link, the current one marked; ancestors a tier below.
- [ ] The header is the title alone.
- [ ] Page tabs are text on one hairline; segmented controls only switch modes.
- [ ] Context-only actions appear only in their context.
- [ ] Each audience's portal shows only its part.
- [ ] Objects open on their overview, not an explainer.
- [ ] One shortcut map, each key shown where its action lives; in a menu, as quiet text at the row's end.
