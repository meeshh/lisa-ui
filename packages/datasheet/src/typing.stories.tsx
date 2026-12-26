import { Button } from "@lisa-ui/react/button";
import { IconButton } from "@lisa-ui/react/icon-button";
import { Panel } from "@lisa-ui/react/panel";
import { readNumber } from "@lisa-ui/utils/numbers";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Hammer, Package, Plus, Redo2, Trash2, Undo2 } from "lucide-react";
import { useRef, useState } from "react";
import {
  ActionsCell,
  CheckCell,
  ChoiceCell,
  CurrencyCell,
  focusCell,
  NumberCell,
  PercentCell,
  TextCell,
} from "./cells.tsx";
import { DataSheet, type PastedCell, SheetCell, type SheetColumn, SheetRow } from "./datasheet.tsx";
import { DateCell } from "./date-cell.tsx";
import { useUndo } from "./undo.tsx";

const COLUMNS: SheetColumn[] = [
  { id: "name", name: "Name", width: 190, main: true, pinned: "start", typed: true },
  { id: "unit", name: "Unit", width: 96 },
  { id: "quantity", name: "Quantity", width: 96, numeric: true, typed: true },
  { id: "price", name: "Unit price", width: 116, numeric: true, typed: true },
  { id: "discount", name: "Discount", width: 92, numeric: true, typed: true },
  { id: "due", name: "Needed by", width: 136 },
  { id: "taxed", name: "Tax", width: 56, centered: true },
  { id: "amount", name: "Amount", width: 124, numeric: true },
  { id: "actions", name: "Actions", width: 48, fixed: true, hiddenName: true, pinned: "end" },
];
const UNITS = ["piece", "hour", "metre"].map((unit) => ({ value: unit, label: unit }));

// Stands for the app: what a row is, what a change means, and what is locked or wrong.
interface Line {
  id: string;
  name: string;
  heading?: boolean;
  work?: boolean;
  unit: string;
  quantity: number | null;
  price: number | null;
  discount: number | null;
  due: string;
  taxed: boolean;
  /** Follows a price list: nobody changes its unit, price or discount here. */
  listed?: boolean;
}
const line = (id: string, name: string, quantity: number, price: number): Line => ({
  ...{ id, name, quantity, price, unit: "piece", discount: null, due: "2027-02-15", taxed: true },
});
const LINES: Line[] = [
  { ...line("kitchen", "Kitchen", 0, 0), heading: true },
  { ...line("top", "Oak worktop", 2, 1310), discount: 10 },
  { ...line("sink", "Steel sink", 1, 140), discount: 5, listed: true },
  { ...line("drainer", "Drainer", 2, 35), discount: 5, listed: true },
  { ...line("tap", "Mixer tap", 1, 85.5) },
  { ...line("fit", "Fitting", 6, 48), unit: "hour", work: true, taxed: false },
];
const amountOf = ({ quantity, price, discount }: Line) =>
  Math.round((quantity ?? 0) * (price ?? 0) * (100 - (discount ?? 0))) / 100;
const change = (id: string, part: Partial<Line>) => (lines: Line[]) =>
  lines.map((one) => (one.id === id ? { ...one, ...part } : one));
const fill = (cells: PastedCell[]) => (lines: Line[]) =>
  cells.reduce(
    (now, { row, column, text }) =>
      change(row, { [column]: column === "name" ? text : readNumber(text) })(now),
    lines,
  );

const LOCALE = "en-US";
const FIXED = { currency: "USD", locale: LOCALE };
interface LineRowProps {
  line: Line;
  onChange: (part: Partial<Line>) => void;
  onRemove: () => void;
}
const LineRow = ({ line, onChange, onRemove }: LineRowProps) => {
  const called = line.name || "the new row";
  return (
    <SheetRow rowId={line.id} level={1} edge={1}>
      <TextCell
        column="name"
        aria-label={`Name of ${called}`}
        placeholder="Give it a name"
        start={line.work ? <Hammer aria-label="Work" /> : <Package aria-label="Product" />}
        value={line.name}
        onValueChange={(name) => onChange({ name })}
      />
      <ChoiceCell
        column="unit"
        aria-label={`Unit of ${called}`}
        options={UNITS}
        locked={line.listed ?? false}
        value={line.unit}
        onValueChange={(unit) => onChange({ unit })}
      />
      <NumberCell
        column="quantity"
        aria-label={`Quantity of ${called}`}
        min={0}
        sums
        locale={LOCALE}
        value={line.quantity}
        error={line.quantity ? undefined : "How many?"}
        onValueChange={(quantity) => onChange({ quantity })}
      />
      <CurrencyCell
        {...FIXED}
        column="price"
        aria-label={`Price of ${called}`}
        min={0}
        locked={line.listed ?? false}
        value={line.price}
        onValueChange={(price) => onChange({ price })}
      />
      <PercentCell
        column="discount"
        aria-label={`Discount on ${called}`}
        min={0}
        max={100}
        locked={line.listed ?? false}
        value={line.discount}
        onValueChange={(discount) => onChange({ discount })}
      />
      <DateCell
        column="due"
        aria-label={`When ${called} is needed`}
        value={line.due}
        onValueChange={(due) => onChange({ due })}
      />
      <CheckCell
        column="taxed"
        aria-label={`Tax on ${called}`}
        checked={line.taxed}
        onCheckedChange={(taxed) => onChange({ taxed })}
      />
      <CurrencyCell
        {...FIXED}
        column="amount"
        aria-label={`Amount of ${called}`}
        value={amountOf(line)}
      />
      <ActionsCell column="actions">
        <IconButton label={`Remove ${called}`} onClick={onRemove}>
          <Trash2 aria-hidden />
        </IconButton>
      </ActionsCell>
    </SheetRow>
  );
};

const money = new Intl.NumberFormat(LOCALE, { style: "currency", currency: "USD" });
const Quote = () => {
  const [lines, setLines] = useState(LINES);
  const sheet = useRef<HTMLTableElement>(null);
  const { apply, undo, redo, canUndo, canRedo } = useUndo({
    value: lines,
    onValueChange: setLines,
  });
  const add = () => {
    const id = `new ${lines.length}`;
    apply((now) => [...now, line(id, "", 1, 0)]);
    requestAnimationFrame(() => focusCell(sheet.current, id, "name"));
  };
  return (
    <Panel flush>
      <div className="flex gap-1 border-b border-line p-2">
        <Button variant="ghost" onClick={add}>
          <Plus aria-hidden /> Add a row
        </Button>
        <IconButton label="Undo" onClick={undo} disabled={!canUndo}>
          <Undo2 aria-hidden />
        </IconButton>
        <IconButton label="Redo" onClick={redo} disabled={!canRedo}>
          <Redo2 aria-hidden />
        </IconButton>
      </div>
      <DataSheet
        ref={sheet}
        aria-label="Quote"
        columns={COLUMNS}
        totals={{
          name: "Everything",
          amount: money.format(lines.reduce((sum, one) => sum + amountOf(one), 0)),
        }}
        onPasteCells={(cells) => apply(fill(cells))}
        onEnterAtEnd={add}
        onUndo={undo}
        onRedo={redo}
      >
        {lines.map((one) =>
          one.heading ? (
            <SheetRow key={one.id} rowId={one.id} heading edge={1}>
              <TextCell
                column="name"
                aria-label="Section name"
                value={one.name}
                onValueChange={(name) => apply(change(one.id, { name }), `${one.id} name`)}
              />
              {COLUMNS.slice(1).map(({ id }) => (
                <SheetCell key={id} column={id} />
              ))}
            </SheetRow>
          ) : (
            <LineRow
              key={one.id}
              line={one}
              onChange={(part) => apply(change(one.id, part), `${one.id} ${Object.keys(part)}`)}
              onRemove={() => apply((now) => now.filter(({ id }) => id !== one.id))}
            />
          ),
        )}
      </DataSheet>
    </Panel>
  );
};

// A whole one with an app around it: there is nothing to set.
const meta = {
  title: "Datasheet/Typing",
  parameters: { layout: "fullscreen", controls: { disable: true } },
  render: () => <Quote />,
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const LOCKED_COLUMNS: SheetColumn[] = [
  { id: "name", name: "Name", width: 150, main: true, pinned: "start" },
  { id: "unit", name: "Unit", width: 91 },
  { id: "quantity", name: "Quantity", width: 87, numeric: true },
  { id: "price", name: "Unit price", width: 113, numeric: true },
  { id: "taxed", name: "Tax", width: 53, centered: true },
];
const LOCKED_NAMES = [
  "Oak worktop",
  "Steel sink with a drainer on the left",
  "Mixer tap",
  "Fitting",
];
/** The cells that can't change have lines, which go on from one to the next. */
export const Locked: Story = {
  render: () => (
    <Panel flush className="max-w-[533px]">
      <DataSheet aria-label="Ordered" columns={LOCKED_COLUMNS}>
        {LOCKED_NAMES.map((name, at) => (
          <SheetRow key={name} rowId={name} edge={1}>
            <TextCell column="name" aria-label={`Name of ${name}`} value={name} locked={at < 3} />
            <ChoiceCell
              column="unit"
              aria-label={`Unit of ${name}`}
              options={UNITS}
              value="piece"
              onValueChange={() => undefined}
              locked={at > 0 && at < 3}
            />
            <NumberCell
              column="quantity"
              aria-label={`Quantity of ${name}`}
              value={at + 1}
              onValueChange={() => undefined}
              locked={at === 1}
            />
            <CurrencyCell
              {...FIXED}
              column="price"
              aria-label={`Price of ${name}`}
              value={140}
              onValueChange={() => undefined}
              locked={at < 3}
            />
            <CheckCell
              column="taxed"
              aria-label={`Tax on ${name}`}
              checked={at !== 2}
              onCheckedChange={() => undefined}
              locked={at < 3}
            />
          </SheetRow>
        ))}
      </DataSheet>
    </Panel>
  ),
};
