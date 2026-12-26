import { Button } from "@lisa-ui/react/button";
import { IconButton } from "@lisa-ui/react/icon-button";
import { Panel } from "@lisa-ui/react/panel";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { EllipsisVertical } from "lucide-react";
import { useState } from "react";
import { fn } from "storybook/test";
import { ActionsCell } from "./cells.tsx";
import {
  DataSheet,
  type DataSheetProps,
  SheetCell,
  type SheetColumn,
  type SheetEdge,
  SheetGroupRow,
  SheetRow,
  type SheetWidths,
} from "./datasheet.tsx";

const COLUMNS: SheetColumn[] = [
  { id: "name", name: "Name", width: 240, main: true, pinned: "start" },
  { id: "code", name: "Part number", width: 124 },
  { id: "unit", name: "Unit", width: 70 },
  { id: "quantity", name: "Quantity", width: 90, numeric: true },
  { id: "price", name: "Unit price", width: 110, numeric: true },
  { id: "amount", name: "Amount", width: 116, numeric: true },
  { id: "actions", name: "Actions", width: 52, fixed: true, hiddenName: true, pinned: "end" },
];

// Stands for the app: what the rows are, what they cost and which are open.
interface Part {
  name: string;
  quantity?: number;
  price?: number;
  edge?: SheetEdge;
  parts?: Part[];
}
const KITCHEN: Part[] = [
  {
    name: "Kitchen",
    edge: 1,
    parts: [
      { name: "Oak worktop", quantity: 2, price: 310 },
      {
        name: "Sink set",
        edge: "orange",
        parts: [
          { name: "Steel sink", quantity: 1, price: 140 },
          { name: "Mixer tap", quantity: 1, price: 85 },
        ],
      },
      {
        name: "Lighting",
        edge: 2,
        parts: [
          {
            name: "Ceiling lamp with a long name that takes a second line",
            quantity: 4,
            price: 45,
          },
        ],
      },
    ],
  },
  { name: "Delivery", quantity: 1, price: 60 },
];
const sum = (part: Part): number =>
  part.parts
    ? part.parts.reduce((total, one) => total + sum(one), 0)
    : (part.quantity ?? 0) * (part.price ?? 0);
const money = (value: number) => value.toLocaleString("en-US", { minimumFractionDigits: 2 });

interface Shown {
  part: Part;
  level: number;
  edge?: SheetEdge | undefined;
}
const openRows = (
  parts: Part[],
  closed: ReadonlySet<string>,
  level = 0,
  edge?: SheetEdge,
): Shown[] =>
  parts.flatMap((part) => [
    { part, level, edge: part.edge ?? edge },
    ...(part.parts && !closed.has(part.name)
      ? openRows(part.parts, closed, level + 1, part.edge)
      : []),
  ]);

const entered = fn();
const Quote = (props: Partial<DataSheetProps>) => {
  const [closed, setClosed] = useState<ReadonlySet<string>>(new Set());
  const [widths, setWidths] = useState<SheetWidths>({});
  const toggle = (name: string, open: boolean) => {
    const next = new Set(closed);
    open ? next.delete(name) : next.add(name);
    setClosed(next);
  };
  return (
    <Panel flush>
      <DataSheet
        aria-label="Quote"
        columns={COLUMNS}
        widths={widths}
        onWidthsChange={setWidths}
        totals={{ name: "Everything", amount: money(sum({ name: "", parts: KITCHEN })) }}
        {...props}
      >
        {openRows(KITCHEN, closed).map(({ part, level, edge }) => (
          <SheetRow
            key={part.name}
            level={level}
            edge={edge}
            {...(part.parts
              ? {
                  heading: true,
                  open: !closed.has(part.name),
                  onOpenChange: (open: boolean) => toggle(part.name, open),
                }
              : { onEnter: () => entered(part.name) })}
          >
            <SheetCell column="name" toggleLabel={`Show what is in ${part.name}`}>
              {part.name}
            </SheetCell>
            <SheetCell column="code">{part.parts ? "" : `P-${part.price}`}</SheetCell>
            <SheetCell column="unit">{part.parts ? "" : "piece"}</SheetCell>
            <SheetCell column="quantity">{part.quantity}</SheetCell>
            <SheetCell column="price">{part.price ? money(part.price) : ""}</SheetCell>
            <SheetCell column="amount">{money(sum(part))}</SheetCell>
            <ActionsCell column="actions">
              <IconButton label={`More about ${part.name}`}>
                <EllipsisVertical aria-hidden />
              </IconButton>
            </ActionsCell>
          </SheetRow>
        ))}
      </DataSheet>
    </Panel>
  );
};

// A whole one with an app around it: there is nothing to set.
const meta = {
  title: "Datasheet/DataSheet",
  parameters: { layout: "fullscreen", controls: { disable: true } },
  render: () => <Quote />,
  beforeEach: () => {
    entered.mockClear();
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Where there is little room, the name and the actions stay and the rest scrolls between them. */
export const Narrow: Story = {
  render: () => (
    <div className="w-[480px]">
      <Quote className="max-h-64" />
    </div>
  ),
};

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" className="w-[480px]">
      <Quote />
    </div>
  ),
};

/** Rows over the whole width, which stay in sight while the rest scrolls. */
export const Groups: Story = {
  render: () => (
    <Panel flush>
      <DataSheet aria-label="To order" columns={COLUMNS.filter(({ id }) => id !== "actions")}>
        {["North Timber", "Bright & Co"].map((supplier) => [
          <SheetGroupRow
            key={supplier}
            title={supplier}
            amount="620.00"
            actions={<Button>Order from {supplier}</Button>}
          />,
          <SheetRow key={`${supplier} part`} level={1} edge={1}>
            <SheetCell column="name">Oak worktop</SheetCell>
            <SheetCell column="code">P-310</SheetCell>
            <SheetCell column="unit">piece</SheetCell>
            <SheetCell column="quantity">2</SheetCell>
            <SheetCell column="price">310.00</SheetCell>
            <SheetCell column="amount">620.00</SheetCell>
          </SheetRow>,
        ])}
      </DataSheet>
    </Panel>
  ),
};
