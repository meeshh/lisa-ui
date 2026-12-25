---
paths:
  - "packages/datagrid/**"
---

# Datagrid

- Only parts, and plain values: `sort` and `onSort`, `selected` and `onSelectedChange`, `page` and `onPageChange`. Sorting, filtering, fetching and which rows are selected are the app's. TanStack Table is in the story, as an example of an app, and never in what is published.
- It is a real `table`, not `role="grid"`: Tab goes through links and buttons.
- One column is `main`: it says what the row is and takes the room there is. The others are as wide as what is in them, `numeric` at the end, `wide` left out on a narrow page.
- `RowLink` in the main cell makes the whole row a link. What else can be pressed lies over it: `ActionsCell`, `SelectCell`.
- `BulkBar` only shows and reports. What runs, what is asked first and what failed is the app's.
- `TableKeys` goes around the search, the table and its footer, and gives them arrows, `x`, `/` and Escape; `KeyHints` in the footer shows them. It finds things by `data-row`, `data-select` and `data-page`, so the parts keep those.
