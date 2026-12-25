import { Button } from "@lisa-ui/react/button";
import { IconButton } from "@lisa-ui/react/icon-button";
import { Panel } from "@lisa-ui/react/panel";
import { readNumber } from "@lisa-ui/utils/numbers";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Hammer, Package, Plus, Redo2, Trash2, Undo2 } from "lucide-react";
import { useRef, useState } from "react";
import { expect, waitFor, within } from "storybook/test";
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

export const Playground: Story = { tags: ["themes"] };

const cellIn =
  (canvas: ReturnType<typeof within>) =>
  (name: string, role = "textbox") =>
    canvas.getByRole(role, { name });

/** Enter goes down, the arrows go everywhere once they are at the edge of the text. */
export const FromCellToCell: Story = {
  play: async ({ canvas, userEvent }) => {
    const cell = cellIn(canvas);
    await userEvent.click(cell("Quantity of Oak worktop"));
    await userEvent.keyboard("3{Enter}");
    await expect(cell("Quantity of Steel sink")).toHaveFocus();
    await expect(cell("Quantity of Oak worktop")).toHaveValue("3");
    await userEvent.keyboard("{Shift>}{Enter}{/Shift}{ArrowRight}");
    await expect(cell("Price of Oak worktop")).toHaveFocus();
    // Over the locked ones.
    await userEvent.keyboard("{ArrowDown}");
    await expect(cell("Price of Mixer tap")).toHaveFocus();
    // On a choice they go on, too, and don't open it.
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    await expect(cell("Unit of Mixer tap", "combobox")).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(cell("Unit of Fitting", "combobox")).toHaveFocus();
    await expect(cell("Unit of Fitting", "combobox")).toHaveAttribute("aria-expanded", "false");
    await userEvent.keyboard("{ArrowUp}{ArrowLeft}");
    const name = cell("Name of Mixer tap") as HTMLInputElement;
    await expect(name).toHaveFocus();
    // In the middle of a text they stay in it.
    name.setSelectionRange(2, 2);
    await userEvent.keyboard("{ArrowRight}");
    await expect(name).toHaveFocus();
    // Out to the row, and into it.
    await userEvent.keyboard("{Escape}");
    await expect(name.closest("tr")).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(name).toHaveFocus();
    // After the last one the app adds another.
    await userEvent.keyboard("{Enter}{Enter}");
    await waitFor(() => expect(cell("Name of the new row")).toHaveFocus());
  },
};

/** Letters don't get in. A sum counts once it is one, and Escape brings back what was there. */
export const Numbers: Story = {
  play: async ({ canvas, userEvent }) => {
    const cell = cellIn(canvas);
    const quantity = cell("Quantity of Oak worktop");
    const amount = quantity.closest("tr");
    await userEvent.click(quantity);
    await userEvent.keyboard("a5b");
    await expect(quantity).toHaveValue("5");
    await userEvent.keyboard("{Escape}=3*4");
    await expect(quantity).toHaveValue("=3*4");
    await expect(amount).toHaveTextContent("14,148.00");
    await userEvent.keyboard("{Escape}");
    await expect(quantity).toHaveValue("2");
    await expect(quantity).toHaveFocus();
    await userEvent.clear(quantity);
    await expect(await within(document.body).findAllByText("How many?")).toHaveLength(2);
    await userEvent.tab();
    await expect(quantity).toHaveAccessibleDescription("How many?");
  },
};

/** Reads "1,310.00" at rest and "1310" while it is changed. Its sign is read out as well. */
export const Money: Story = {
  play: async ({ canvas, userEvent }) => {
    const cell = cellIn(canvas);
    const price = cell("Price of Oak worktop");
    await expect(price).toHaveValue("1,310.00");
    await expect(price).toHaveAccessibleDescription("$");
    await userEvent.click(price);
    await expect(price).toHaveValue("1310");
    // One point, and nothing below what it may be.
    await userEvent.keyboard("-12.5.0");
    await expect(price).toHaveValue("12.50");
    await userEvent.tab();
    await expect(price).toHaveValue("12.50");
    const discount = cell("Discount on Oak worktop");
    await userEvent.click(discount);
    await userEvent.keyboard("150");
    await userEvent.tab();
    await expect(discount).toHaveValue("100");
  },
};

/** A price copied from a web page or a mail goes in as the number it is. */
export const PastingMoney: Story = {
  play: async ({ canvas, userEvent }) => {
    const price = cellIn(canvas)("Price of Oak worktop");
    await userEvent.click(price);
    paste(price, "1.200,75 €");
    await expect(price).toHaveValue("1200.75");
    await userEvent.tab();
    await expect(price).toHaveValue("1,200.75");
    await userEvent.click(price);
    paste(price, "on request");
    await expect(price).toHaveValue("1200.75");
  },
};

/** Enter opens a choice, Space ticks a box, and Enter leaves a date for the one under it. */
export const OtherKinds: Story = {
  play: async ({ canvas, userEvent }) => {
    const cell = cellIn(canvas);
    const page = within(document.body);
    const unit = cell("Unit of Oak worktop", "combobox");
    unit.focus();
    await userEvent.keyboard("{Enter}");
    const option = await page.findByRole("option", { name: "piece" });
    await waitFor(() => expect(option).toHaveFocus());
    await userEvent.click(page.getByRole("option", { name: "metre" }));
    await expect(unit).toHaveTextContent("metre");
    await waitFor(() => expect(page.queryByRole("listbox")).toBeNull());
    const tax = cell("Tax on Oak worktop", "checkbox");
    tax.focus();
    await userEvent.keyboard(" {Enter}");
    await expect(tax).not.toBeChecked();
    await expect(cell("Tax on Steel sink", "checkbox")).toHaveFocus();
    canvas.getByLabelText("When Oak worktop is needed").focus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByLabelText("When Steel sink is needed")).toHaveFocus();
  },
};

/** The ring goes round with the corner of the panel, and is as thick beside a pinned cell. */
export const Ring: Story = {
  play: async ({ canvas, userEvent }) => {
    const cell = cellIn(canvas);
    const ringOf = (at: Element) => getComputedStyle(at.closest("td") as Element, "::after");
    const name = cell("Name of Fitting");
    name.focus();
    await expect(parseFloat(ringOf(name).borderEndStartRadius)).toBeGreaterThan(5);
    const unit = cell("Unit of Oak worktop", "combobox");
    const beside = cell("Name of Oak worktop").closest("td") as Element;
    unit.focus();
    const colour = ringOf(unit).borderInlineStartColor;
    await expect(getComputedStyle(beside).borderInlineEndColor).toBe(colour);
    await userEvent.click(unit);
    const list = await within(document.body).findByRole("listbox");
    await expect(getComputedStyle(beside).borderInlineEndColor).toBe(colour);
    await waitFor(() => expect(within(list).getByRole("option", { name: "piece" })).toHaveFocus());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(list).not.toBeVisible());
  },
};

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
  play: async ({ canvas }) => {
    const sheet = canvas.getByRole("treegrid");
    const cells = [...sheet.querySelectorAll<HTMLElement>("[data-sheet-locked]")];
    await expect(cells).toHaveLength(12);
    const from = sheet.getBoundingClientRect();
    const size = parseFloat(sheet.style.getPropertyValue("--hatch"));
    // Where the pattern begins is a whole number of times its size away, in every cell.
    const off = (at: number) => Math.abs(at / size - Math.round(at / size)) * size;
    for (const cell of cells) {
      const box = cell.getBoundingClientRect();
      const [x = "", y = ""] = getComputedStyle(cell).backgroundPosition.split(" ");
      await expect(off(box.left - from.left + parseFloat(x))).toBeLessThan(1);
      await expect(off(box.top - from.top + parseFloat(y))).toBeLessThan(1);
    }
  },
};

/** What the browser sends; false when it was taken care of. */
const paste = (cell: HTMLElement, text: string) => {
  const clipboardData = new DataTransfer();
  clipboardData.setData("text/plain", text);
  return cell.dispatchEvent(
    new ClipboardEvent("paste", { clipboardData, bubbles: true, cancelable: true }),
  );
};
/** Cells from a spreadsheet fill those from here on. A locked one keeps its place. */
export const Pasting: Story = {
  play: async ({ canvas, userEvent }) => {
    const cell = cellIn(canvas);
    await userEvent.click(cell("Name of Oak worktop"));
    paste(
      cell("Name of Oak worktop"),
      '"Ash ""top"""\t4\t$1,200.00\t5%\n"Deep\nsink"\t2\t999\t0%\r\n',
    );
    await waitFor(() => expect(cell('Name of Ash "top"')).toHaveFocus());
    await expect(cell('Price of Ash "top"')).toHaveValue("1,200.00");
    await expect(cell('Discount on Ash "top"')).toHaveValue("5");
    await expect(canvas.getByRole("status")).toHaveTextContent("6 cells pasted");
    // All of it is one step back, also from the cell it was pasted in.
    await userEvent.keyboard("{Control>}z{/Control}");
    await expect(cell("Price of Oak worktop")).toHaveValue("1,310.00");
    await userEvent.keyboard("{Control>}{Shift>}z{/Shift}{/Control}");
    await expect(cell('Price of Ash "top"')).toHaveValue("1,200.00");
    // One text is only pasted into the cell.
    await expect(paste(cell('Name of Ash "top"'), "Beech")).toBe(true);
  },
};

/** A word is one step, not one for each letter. */
export const Undo: Story = {
  play: async ({ canvas, userEvent }) => {
    const name = canvas.getByRole("textbox", { name: "Section name" });
    await userEvent.clear(name);
    await userEvent.type(name, "Bath");
    await userEvent.click(canvas.getByRole("button", { name: "Undo" }));
    await expect(name).toHaveValue("Kitchen");
    await expect(canvas.getByRole("button", { name: "Undo" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Redo" }));
    await expect(name).toHaveValue("Bath");
  },
};
