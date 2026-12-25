---
paths:
  - "packages/datasheet/**"
---

# Datasheet

`datagrid` is for finding a record, this one for working in one: things made of parts.

- The app gives plain rows, one after the other, only those that are open, each with its `level`. What is in what, sums, which columns there are and who may see them are the app's, and no word about them is in here.
- `columns` says how wide each is, which is `main` and which are `pinned`. The app leaves out columns where there is little room. `widths` holds only what somebody changed.
- It is a `table` with `role="treegrid"`: the row has the keyboard, one stop for Tab. Arrows go through rows, open and close them and go out to what a row is in. Keys only work while the row itself has the keyboard, not something in it (`internal/keys.ts`).
- What the mouse can do, the keyboard can: from the first row up into the header, where Shift and an arrow change the width and Enter gives back the usual one. It is said aloud.
- An `edge` shows what belongs together. The level says it as well, so it is never by colour alone.
- Offsets and lines go by start and end. What spans the whole width stays in sight with `100cqw`.

## Typing

- **Each kind of value has its cell** (`cells.tsx`): `TextCell`, `NumberCell`, `CurrencyCell`, `PercentCell`, `ChoiceCell`, `CheckCell`, `ActionsCell`, and `DateCell` in a file of its own because of DayPicker. It knows how its value reads and what may be typed. A new kind is a new cell, never a `format` or `parse` that the app passes.
- **Letters never get into a number**: they are stopped before they are in the field. `sums` allows `=3*12`. Pasted money, "$1,200.50", goes in as its number (`readNumber` in utils). At rest it reads `1,200.00`, and in the cell `1200`, all selected.
- **Every icon and sign has its own place** (`Slot` in `internal/frame.tsx`), with room between it and the content. Nothing lies over it.
- **The ring is one shape** (`RING`) over the lines around the cell, as thick on every side. It follows the corner of the `Panel` (`--corner`, `--corner-top`). A pinned cell lies over its neighbour, so its own line stands in for that side: change both together, for the focus, an open list and a mistake.
- **Quiet**: signs are soft and at the edge, so that numbers line up. An empty value has no sign. The arrow of a choice and the calendar of a date show only in the row somebody points at or works in (`CUE`).
- `locked` is usually typed in and can't change now: all in it is faint, on 45° lines, and it is `aria-disabled`. The lines are one pattern for the whole sheet (`internal/hatch.ts`): every cell shows its part of it by where it is, in whole pixels of the screen, so that they go on in the next cell. Never give a cell a pattern of its own. What is in it stays above 2.5:1 on them, so that it can still be read. Without `onValueChange` a cell shows what the app worked out. `error` is an icon, a red line, and words while somebody is there.
- Enter opens a choice, and arrows change a date. Elsewhere Enter goes down and Shift Enter up, arrows go on from the edge of the text, Escape goes back to the row, and Enter or F2 into it. After the last row Enter is `onEnterAtEnd`.
- `typed` columns take what is pasted, by their order. A locked cell keeps its place and is left out. The app gets every cell with its row and column in one call, so that it is one step to undo. Rows need a `rowId`.
- `useUndo` remembers whole values. ⌘Z is the browser's while something was typed in the cell, and ours otherwise.
