# Decision records

Every decision about Side A that matters is written down here, one file per decision, numbered in the order it was made.

## How they work

- **Proposed, then decided.** A record lists each question with a recommendation. It's accepted when I decide, on its issue or by merging it.
- **Before the code.** A change that needs a decision gets its record first, and the code follows what it says.
- **History stays as written.** A decided record isn't rewritten. When a later one changes it, the earlier one gains a "Later changes" line under its status, and small rulings are added at the end as dated amendments.

**Status:** *Accepted* means decided and in force. *Amended* means accepted, with parts changed later; its "Later changes" line says where. *Withdrawn* means taken back, and kept as history.

## Format

```markdown
# ADR-NNNN: The decision, in a few words

- Status: **Accepted** (YYYY-MM-DD)
- Issue: #N

## Context
What made this worth deciding, in a paragraph.

## Decision
What was decided, as a numbered list.

## Consequences
What it changes, what it costs, and what it rules out.
```

## Records

| ADR | Title | Status | Summary |
|---|---|---|---|
| [0001](0001-the-design-pass.md) | The design pass: Side A, in the family | Amended | Day first with a night mode, Fab's feel and Fifty Thirds' manners around the record player; two voices (Archivo and my handwriting); navy as the one accent; the record, the arm and the label kept as they are. |
| [0002](0002-how-changes-are-proven.md) | How changes are proven | Accepted | No unit test suite; every change is built, linted and seen in Chrome and Safari, at phone and laptop widths, by night and by day, before it's merged. |
| [0004](0004-the-refinement.md) | The refinement: less template, more mine | Amended | Small corners instead of pills, the old site's frosted glass back over the playing gradient, plain section names, and "Say hi" printed like the record label. |
| [0003](0003-record-pressings.md) | Record pressings | Amended | Five pressings, two see-through colors and three patterns, one picked per visit with a day and a night cut; the label is recolored to suit each, and the grooves, layout and arm stay as they are. |
| [0005](0005-pressings-round-two.md) | Pressings, round two, and one long groove | Accepted | Six pressings: Coke Bottle for Sea Glass, splatter redrawn as smashed chips, Half & Half for Whirlpool, and Black; the grooves become one spiral from the rim to the locked groove. |
| [0006](0006-flat-and-larger.md) | Flat buttons, and the work at full size | Accepted | Every button is flat and nothing moves when pressed; projects sit on solid panels with their words under them; Fab stays in its night colors by day; technologies are a line of words. |
