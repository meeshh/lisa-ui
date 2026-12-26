import { Badge } from "@lisa-ui/react/badge";
import { Button, ButtonLabel } from "@lisa-ui/react/button";
import { EmptyState } from "@lisa-ui/react/empty-state";
import { IconButton } from "@lisa-ui/react/icon-button";
import { Menu, MenuItem } from "@lisa-ui/react/menu";
import { Panel } from "@lisa-ui/react/panel";
import { SearchInput } from "@lisa-ui/react/search-input";
import { Shortcuts } from "@lisa-ui/react/shortcuts";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  type SortingState,
  sortFn_basic,
  sortFn_text,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import { Copy, Download, EllipsisVertical } from "lucide-react";
import { useRef, useState } from "react";
import { expect, within } from "storybook/test";
import { BulkBar, TableFooter, TableToolbar } from "./bars.tsx";
import { KeyHints, TableKeys } from "./keys.tsx";
import { Pagination } from "./pagination.tsx";
import {
  ActionsCell,
  ActionsHeaderCell,
  Cell,
  DataTable,
  HeaderCell,
  Row,
  RowLink,
  SelectCell,
  SelectHeaderCell,
  TableBody,
  TableHead,
} from "./table.tsx";

// The whole list with an app around it: there is nothing to set.
const meta = {
  title: "Datagrid/DataTable",
  parameters: { layout: "fullscreen", controls: { disable: true } },
  decorators: [
    (Story) => (
      <Shortcuts>
        <Story />
      </Shortcuts>
    ),
  ],
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

interface Offer {
  id: string;
  title: string;
  customer: string;
  total: number;
}
const NAMES = ["Biology lab", "Chemistry set", "Microscopes", "Cold storage", "Safety cabinets"];
const PLACES = ["Cedar Lab", "Hill School", "River Hospital"];
const OFFERS: Offer[] = Array.from({ length: 23 }, (_, at) => ({
  id: String(at + 1),
  title: `${NAMES[at % NAMES.length]} ${at + 1}`,
  customer: PLACES[at % PLACES.length] ?? "",
  total: ((at * 737) % 5000) + 120,
}));
const PAGE_SIZE = 10;
const money = (value: number) => `$${value.toLocaleString("en-US")}.00`;

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { basic: sortFn_basic, text: sortFn_text },
});
const column = createColumnHelper<typeof features, Offer>();
const COLUMNS = column.columns([
  column.accessor("title", { header: "Offer", sortFn: "text" }),
  column.accessor("customer", { header: "Customer", sortFn: "text" }),
  column.accessor("total", { header: "Total", sortFn: "basic" }),
]);
const LOOK: Record<string, { main?: boolean; numeric?: boolean; wide?: boolean }> = {
  title: { main: true },
  customer: { wide: true },
  total: { numeric: true },
};

/** Which rows are selected is the app's as well. */
const useSelection = (shown: string[]) => {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const last = useRef<string>(undefined);
  const select = (ids: string[], on: boolean) =>
    setSelected((before) => {
      const next = new Set(before);
      for (const id of ids) on ? next.add(id) : next.delete(id);
      return next;
    });
  const toggle = (id: string, on: boolean, range: boolean) => {
    const to = shown.indexOf(id);
    const from = range && last.current ? shown.indexOf(last.current) : to;
    last.current = id;
    select(shown.slice(Math.min(from, to), Math.max(from, to) + 1), on);
  };
  return { selected, select, toggle, clear: () => setSelected(new Set()) };
};

const Offers = () => {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [sorting, setSorting] = useState<SortingState>([]);
  const found = OFFERS.filter(({ title }) => title.toLowerCase().includes(query.toLowerCase()));
  const table = useTable({
    features,
    columns: COLUMNS,
    data: found,
    getRowId: ({ id }) => id,
    state: { sorting },
    onSortingChange: setSorting,
  });
  const rows = table.getRowModel().rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const ids = rows.map(({ id }) => id);
  const { selected, select, toggle, clear } = useSelection(ids);
  const here = ids.filter((id) => selected.has(id)).length;
  return (
    <main className="flex min-h-[40rem] flex-col gap-4">
      <TableKeys main>
        <Panel flush>
          <TableToolbar>
            <SearchInput
              aria-label="Search offers"
              value={query}
              onSearch={(text) => {
                setQuery(text);
                setPage(1);
              }}
            />
          </TableToolbar>
          {rows.length ? (
            <DataTable aria-label="Offers">
              <TableHead>
                <SelectHeaderCell
                  label="Select all on this page"
                  selected={here === ids.length}
                  some={here > 0}
                  onSelectedChange={(on) => select(ids, on)}
                />
                {table.getFlatHeaders().map((header) => (
                  <HeaderCell
                    key={header.id}
                    {...LOOK[header.column.id]}
                    sort={header.column.getIsSorted()}
                    onSort={() => header.column.toggleSorting()}
                  >
                    <table.FlexRender header={header} />
                  </HeaderCell>
                ))}
                <HeaderCell>Status</HeaderCell>
                <ActionsHeaderCell />
              </TableHead>
              <TableBody>
                {rows.map(({ id, original: { title, customer, total } }) => (
                  <Row key={id} selected={selected.has(id)}>
                    <SelectCell
                      label={`Select ${title}`}
                      selected={selected.has(id)}
                      onSelectedChange={(on, range) => toggle(id, on, range)}
                    />
                    <Cell main>
                      <RowLink href={`#${id}`}>{title}</RowLink>
                    </Cell>
                    <Cell wide>{customer}</Cell>
                    <Cell numeric>{money(total)}</Cell>
                    <Cell>
                      <Badge tone="info">Sent</Badge>
                    </Cell>
                    <ActionsCell>
                      <Menu
                        trigger={
                          <IconButton label={`Actions for ${title}`}>
                            <EllipsisVertical aria-hidden />
                          </IconButton>
                        }
                      >
                        <MenuItem>
                          <Copy aria-hidden /> Duplicate
                        </MenuItem>
                      </Menu>
                    </ActionsCell>
                  </Row>
                ))}
              </TableBody>
            </DataTable>
          ) : (
            <EmptyState title="Nothing matches" />
          )}
          <TableFooter sticky={!selected.size}>
            <KeyHints />
            <Pagination
              page={page}
              pageSize={PAGE_SIZE}
              total={found.length}
              onPageChange={setPage}
            />
          </TableFooter>
        </Panel>
      </TableKeys>
      {selected.size ? (
        <BulkBar status={`${selected.size} selected`} onClear={clear}>
          <Button variant="neutral">
            <Download aria-hidden /> <ButtonLabel>Download PDF</ButtonLabel>
          </Button>
        </BulkBar>
      ) : null}
    </main>
  );
};

/** Connected to TanStack Table by the app: the package knows nothing of it. */
export const WithTanStack: Story = { render: () => <Offers /> };

export const Sorting: Story = {
  render: () => <Offers />,
  play: async ({ canvas, userEvent }) => {
    // This package's classes are there.
    await expect(getComputedStyle(canvas.getByRole("table")).borderCollapse).toBe("collapse");
    await userEvent.click(canvas.getByRole("button", { name: "Offer" }));
    await expect(canvas.getByRole("columnheader", { name: "Offer" })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );
    await expect(canvas.getAllByRole("row")[1]).toHaveTextContent("Biology lab 1");
  },
};
/** With Shift it goes for everything since the last one, and it holds over pages. */
export const Selecting: Story = {
  render: () => <Offers />,
  play: async ({ canvas, userEvent }) => {
    const box = (name: string) => canvas.getByRole("checkbox", { name });
    await userEvent.click(box("Select Biology lab 1"));
    await userEvent.keyboard("{Shift>}");
    await userEvent.click(box("Select Cold storage 4"));
    await userEvent.keyboard("{/Shift}");
    const bar = canvas.getByRole("region", { name: "Actions for what is selected" });
    await expect(within(bar).getByRole("status")).toHaveTextContent("4 selected");
    await expect(box("Select all on this page")).toBePartiallyChecked();
    await userEvent.click(canvas.getByRole("button", { name: "Next page" }));
    await expect(within(bar).getByRole("status")).toHaveTextContent("4 selected");
    await userEvent.click(within(bar).getByRole("button", { name: "Select nothing" }));
    await expect(canvas.queryByRole("region", { name: /selected/ })).toBeNull();
  },
};
/** From nowhere in particular the arrows go into the list. */
export const Keyboard: Story = {
  render: () => <Offers />,
  play: async ({ canvas, userEvent }) => {
    const link = (name: string) => canvas.getByRole("link", { name });
    await userEvent.keyboard("{ArrowDown}");
    await expect(link("Biology lab 1")).toHaveFocus();
    await userEvent.keyboard("j");
    await expect(link("Chemistry set 2")).toHaveFocus();
    await userEvent.keyboard("x");
    await expect(canvas.getByRole("checkbox", { name: "Select Chemistry set 2" })).toBeChecked();
    await userEvent.keyboard("k{ArrowRight}");
    await expect(canvas.getByText("11–20 of 23")).toBeVisible();
    await userEvent.keyboard("/");
    const search = canvas.getByRole("searchbox", { name: "Search offers" });
    await expect(search).toHaveFocus();
    // Here they are letters.
    await userEvent.keyboard("xj");
    await expect(search).toHaveValue("xj");
    await userEvent.keyboard("{Escape}");
    await expect(search).not.toHaveFocus();
  },
};
export const Pages: Story = {
  render: () => <Offers />,
  play: async ({ canvas, userEvent }) => {
    const next = canvas.getByRole("button", { name: "Next page" });
    await userEvent.click(next);
    await userEvent.click(next);
    await expect(canvas.getByText("21–23 of 23")).toBeVisible();
    await expect(next).toBeDisabled();
  },
};
