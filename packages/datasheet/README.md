# @lisa-ui/datasheet

A table to work in, with the keyboard of a spreadsheet: rows in rows, a cell for each kind of value, pinned and resizable columns, pasting from a spreadsheet, and undo.

```sh
pnpm add @lisa-ui/datasheet @lisa-ui/react @lisa-ui/theme @base-ui/react lucide-react tailwindcss
```

`DateCell` also needs `@daypicker/react`.

```css
@import "tailwindcss";
@import "@lisa-ui/theme/theme.css";
@import "@lisa-ui/react/styles.css";
@import "@lisa-ui/datasheet/styles.css";
```

```tsx
import { CurrencyCell, NumberCell, TextCell } from "@lisa-ui/datasheet/cells";
import { DataSheet, SheetRow } from "@lisa-ui/datasheet/datasheet";

const COLUMNS = [
  { id: "name", name: "Name", width: 220, main: true, typed: true },
  { id: "quantity", name: "Quantity", width: 96, numeric: true, typed: true },
  { id: "amount", name: "Amount", width: 120, numeric: true },
];

<DataSheet aria-label="Quote" columns={COLUMNS}>
  {lines.map(({ id, name, quantity, price }) => (
    <SheetRow key={id} rowId={id}>
      <TextCell
        column="name"
        aria-label={`Name of ${name}`}
        value={name}
        onValueChange={(name) => change(id, { name })}
      />
      <NumberCell
        column="quantity"
        aria-label={`Quantity of ${name}`}
        min={0}
        value={quantity}
        onValueChange={(quantity) => change(id, { quantity })}
      />
      <CurrencyCell
        column="amount"
        aria-label={`Amount of ${name}`}
        currency="USD"
        value={(quantity ?? 0) * price}
      />
    </SheetRow>
  ))}
</DataSheet>;
```

A cell without `onValueChange` shows a result. With `locked` it can't be changed now.

[Everything about lisa-ui](https://github.com/meeshh/lisa-ui)
