# @lisa-ui/datagrid

Parts for lists of records: sorting, selection, pages, keys, and actions for several rows. Bring your own table logic, such as TanStack Table.

```sh
pnpm add @lisa-ui/datagrid @lisa-ui/react @lisa-ui/theme @base-ui/react lucide-react tailwindcss
```

```css
@import "tailwindcss";
@import "@lisa-ui/theme/theme.css";
@import "@lisa-ui/react/styles.css";
@import "@lisa-ui/datagrid/styles.css";
```

```tsx
import { Cell, DataTable, HeaderCell, Row, TableBody, TableHead } from "@lisa-ui/datagrid/table";

<DataTable aria-label="Products">
  <TableHead>
    <HeaderCell main sort="asc" onSort={turn}>
      Name
    </HeaderCell>
    <HeaderCell numeric>Price</HeaderCell>
  </TableHead>
  <TableBody>
    {products.map(({ id, name, price }) => (
      <Row key={id}>
        <Cell main>{name}</Cell>
        <Cell numeric>{price}</Cell>
      </Row>
    ))}
  </TableBody>
</DataTable>;
```

[Everything about lisa-ui](https://github.com/meeshh/lisa-ui)
