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

- `TextCell` and `NumberCell` (`cells.tsx`) fill a cell. `locked` ones are only read, `error` says what is wrong, and `NumberCell` keeps what is typed apart from what it stands for. What a text comes to is the app's `parse`.
- Enter goes down and Shift Enter up, arrows go on from the edge of the text, Escape goes back to the row, and Enter or F2 into it. After the last row Enter is `onEnterAtEnd`.
- `typed` columns take what is pasted, by their order. A locked cell keeps its place and is left out. The app gets every cell with its row and column in one call, so that it is one step to undo. Rows need a `rowId`.
- `useUndo` remembers whole values. ⌘Z is the browser's while something was typed in the cell, and ours otherwise.
