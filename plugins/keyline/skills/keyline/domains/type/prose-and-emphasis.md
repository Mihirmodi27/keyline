# Prose and emphasis

The reading half: blocks sharing the body size and what separates them, emphasis per preset, and imported prose. Spacing values between blocks belong to the layout guide; this file names only the ratios that are type signals. The CSS for each section: `reference/web/type/text.md`.

## The container sets the register

One container carries the reading size, leading, tier and measure; every block inside overrides only what differs. A paragraph setting its own size inside it is a finding: it has opted out of the register, and the next restyle will miss it.

## Reading blocks, and the axis each owns

Each block at body size needs a signal the others don't use (`type.each-role-owns-a-signal`). A typical set:

| Block | Role | Its signal | What it must not do |
|---|---|---|---|
| Body | `type.body` | none — the baseline | set its own size |
| Lead | `type.lead` | more open leading, more space below | be larger than the heading above it |
| Keyline | project role under `type.body` | `weight.strong`, symmetric space | appear twice in one section |
| Dek | `type.supporting` | `text.secondary`, tighter leading | read as the first paragraph |
| Pull quote | project role between `type.body` and `type.heading` | a solid bar and a voice — the reading family's italic or the display weight | rise above `type.heading` (`type.size-follows-rank`), or stay at body size, where it is a blockquote |
| Note | project role under `type.meta` | one size down, `text.tertiary`, a lighter rule | share the quote's rule weight |
| Caption | `type.meta` | one size down, `text.tertiary` | sit at body size, competing with the next paragraph |

**Dek and lead are the tightest pairing** — often adjacent, told apart only by tier and leading. Check them first when a page looks undifferentiated.

**Two indented rules on one page must be unmistakable.** If quote and note both carry a left rule, the rules differ in weight — a heavy bar against a hairline, the bar about three times the rule — *and* their type in size and tier: the note a step smaller and two tiers quieter.

Heading space is asymmetric (`layout.space-groups`); the keyline is the deliberate exception, symmetric because it belongs to neither neighbour.

## Two block types worth having

Both answer one diagnosis: a body of writing that is a hundred-odd paragraphs and nothing else. Not too much content — **one texture**.

**The keyline — the one sentence a section is for.** Promote a sentence out of its paragraph and delete it there; that discipline is the point, so a section that gains a keyline gets shorter. One per section, never two.

**The note — an aside outside the argument**: a caveat, a scope limit, provenance. With somewhere to go, qualifications leave the main text.

Enforce the discipline at build time: fail on a blank keyline or note, two keylines in one section, or a keyline grown back to paragraph length.

## Quotes

A quote at body size is a blockquote, not a pull quote: there the bar is the whole signal (`type.each-role-owns-a-signal`), so it is solid, rounded at its ends, and runs the quote's full height with its citation. A squared bar reads as a table rule. The citation sits a size down in `text.tertiary`, upright wherever italic is off.

## Lists

Markers sit a tier below the text, in the `mark` tier; at text colour, bullets pull the eye down the left edge. Ordered markers are tabular (`type.aligned-numbers-are-tabular`). Items sit closer to each other than to what follows the list.

## Emphasis, per preset

Keep the semantic tags — assistive technology announces them — and map their look onto an existing axis (`type.emphasis-uses-existing-axes`). The mapping per preset is the italic, strong emphasis and citations dials in `domains/type/guide.md`; Glass's is in `glass/type/guide.md`.

## Prose you can't put classes on

Markdown, a CMS rich-text field, a README: a string with nothing to hang a class on. Style it by element inside one scoped container, each element mapped onto an existing role (`type.imported-text-joins-the-ladder`):

| Element | Role |
|---|---|
| the container | `type.body` size and leading |
| first- and second-level headings | `type.heading`: size, leading, tracking, `weight.strong` |
| third-level heading | `type.subheading`, `weight.strong` |
| fourth-level heading | `type.meta` size, `weight.strong`, `text.secondary` |
| inline code | `family.mono`, a step below the surrounding text |
| tables | `type.meta` size, tabular figures |
| list markers | the `mark` tier, tabular figures |

What this must get right that authored prose doesn't, beyond the top heading `type.imported-text-joins-the-ladder` already caps:

- **The first child's top margin goes**, or an opening heading pushes its space above nothing.
- **Three heading levels, not two.** Documents nest deeper than designed pages: the third level takes `type.subheading`, and the fourth a real role, not a default.
- **Code blocks and tables scroll inside their own box**, being Markdown's two unbounded things; the page never scrolls sideways.
- **Your own markers.** A default disc at body size is usually the heaviest thing on the page.
- **Only mapped elements.** Definition lists, keys and superscripts are the usual misses.

A role added for imported prose — only where the document needs something the pages don't — is a project role with a `DESIGN.md` row like any other.
