import { Button } from "@lisa-ui/react/button";
import { Panel } from "@lisa-ui/react/panel";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef, useState } from "react";
import { expect, waitFor } from "storybook/test";
import { focusCell, NumberCell, TextCell } from "./cells.tsx";
import { DataSheet, type PastedCell, SheetCell, type SheetColumn, SheetRow } from "./datasheet.tsx";
import { useUndo } from "./undo.tsx";

const COLUMNS: SheetColumn[] = [
  { id: "name", name: "Name", width: 220, main: true, pinned: "start", typed: true },
  { id: "unit", name: "Unit", width: 90, typed: true },
  { id: "quantity", name: "Quantity", width: 100, numeric: true, typed: true },
  { id: "price", name: "Unit price", width: 120, numeric: true, typed: true },
  { id: "amount", name: "Amount", width: 120, numeric: true },
];

// Stands for the app: what a row is, what a change means, and what is locked or wrong.
interface Line {
  id: string;
  name: string;
  heading?: boolean;
  unit: string;
  quantity: number | null;
  price: number;
  /** Follows a price list. */
  listed?: boolean;
}
const line = (id: string, name: string, quantity: number, price: number, listed = false): Line => ({
  ...{ id, name, quantity, price, listed, unit: "piece" },
});
const LINES: Line[] = [
  { ...line("kitchen", "Kitchen", 0, 0), heading: true },
  line("top", "Oak worktop", 2, 310),
  line("sink", "Steel sink", 1, 140, true),
  line("tap", "Mixer tap", 1, 85),
];
const money = (value: number) => value.toLocaleString("en-US", { minimumFractionDigits: 2 });
/** The app may take more than a number. */
const sumOf = (text: string) => {
  const parts = text.replace(/^=/, "").split("*").map(Number);
  return parts.some(Number.isNaN) ? null : parts.reduce((all, one) => all * one, 1);
};
const change = (id: string, part: Partial<Line>) => (lines: Line[]) =>
  lines.map((one) => (one.id === id ? { ...one, ...part } : one));
const fill = (cells: PastedCell[]) => (lines: Line[]) =>
  cells.reduce((now, { row, column, text }) => {
    const number = column === "quantity" || column === "price";
    return change(row, { [column]: number ? sumOf(text) : text })(now);
  }, lines);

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
  const total = lines.reduce((sum, { quantity, price }) => sum + (quantity ?? 0) * price, 0);
  return (
    <Panel flush>
      <div className="flex gap-2 border-b border-line p-3">
        <Button onClick={add}>Add</Button>
        <Button onClick={undo} disabled={!canUndo}>
          Undo
        </Button>
        <Button onClick={redo} disabled={!canRedo}>
          Redo
        </Button>
      </div>
      <DataSheet
        ref={sheet}
        aria-label="Quote"
        columns={COLUMNS}
        totals={{ name: "Everything", amount: money(total) }}
        onPasteCells={(cells) => apply(fill(cells))}
        onEnterAtEnd={add}
        onUndo={undo}
        onRedo={redo}
      >
        {lines.map(({ id, name, heading = false, unit, quantity, price, listed = false }) => {
          const set = (part: Partial<Line>) =>
            apply(change(id, part), `${id} ${Object.keys(part)}`);
          const called = name || "the new row";
          return (
            <SheetRow key={id} rowId={id} heading={heading} level={heading ? 0 : 1} edge={1}>
              <TextCell
                column="name"
                aria-label={heading ? "Section name" : `Name of ${called}`}
                placeholder="Give it a name"
                value={name}
                onValueChange={(next) => set({ name: next })}
              />
              {heading ? (
                COLUMNS.slice(1).map((column) => <SheetCell key={column.id} column={column.id} />)
              ) : (
                <>
                  <TextCell
                    column="unit"
                    aria-label={`Unit of ${called}`}
                    value={unit}
                    onValueChange={(next) => set({ unit: next })}
                  />
                  <NumberCell
                    column="quantity"
                    aria-label={`Quantity of ${called}`}
                    value={quantity}
                    parse={sumOf}
                    error={quantity === null ? "How many?" : undefined}
                    onValueChange={(next) => set({ quantity: next })}
                  />
                  <NumberCell
                    column="price"
                    aria-label={`Price of ${called}`}
                    value={price}
                    format={money}
                    locked={listed}
                    onValueChange={(next) => set({ price: next ?? 0 })}
                  />
                  <SheetCell column="amount">{money((quantity ?? 0) * price)}</SheetCell>
                </>
              )}
            </SheetRow>
          );
        })}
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

/** Enter goes down, the arrows go everywhere once they are at the edge of the text. */
export const FromCellToCell: Story = {
  play: async ({ canvas, userEvent }) => {
    const cell = (name: string) => canvas.getByRole("textbox", { name });
    await userEvent.click(cell("Quantity of Oak worktop"));
    await userEvent.keyboard("3{Enter}");
    await expect(cell("Quantity of Steel sink")).toHaveFocus();
    await expect(cell("Quantity of Oak worktop")).toHaveValue("3");
    await expect(canvas.getByRole("row", { name: /^Everything/ })).toHaveTextContent("1,155.00");
    await userEvent.keyboard("{Shift>}{Enter}{/Shift}{ArrowRight}");
    await expect(cell("Price of Oak worktop")).toHaveFocus();
    // Over the locked one.
    await userEvent.keyboard("{ArrowDown}");
    await expect(cell("Price of Mixer tap")).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    await expect(cell("Unit of Mixer tap")).toHaveFocus();
    // In the middle of a text they stay in it.
    (cell("Unit of Mixer tap") as HTMLInputElement).setSelectionRange(2, 2);
    await userEvent.keyboard("{ArrowRight}");
    await expect(cell("Unit of Mixer tap")).toHaveFocus();
    // Out to the row, and into it.
    await userEvent.keyboard("{Escape}");
    await expect(cell("Unit of Mixer tap").closest("tr")).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(cell("Name of Mixer tap")).toHaveFocus();
    // After the last one the app adds another.
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(cell("Name of the new row")).toHaveFocus());
  },
};

/** What isn't a number yet doesn't count, an app may take sums, and Escape brings back what was. */
export const Numbers: Story = {
  play: async ({ canvas, userEvent }) => {
    const quantity = canvas.getByRole("textbox", { name: "Quantity of Oak worktop" });
    const row = quantity.closest("tr");
    await userEvent.click(quantity);
    await userEvent.keyboard("=3*4");
    await expect(row).toHaveTextContent("3,720.00");
    await userEvent.keyboard("x");
    await expect(quantity).toHaveAttribute("aria-invalid", "true");
    await expect(row).toHaveTextContent("3,720.00");
    await userEvent.keyboard("{Escape}");
    await expect(quantity).toHaveValue("2");
    await expect(row).toHaveTextContent("620.00");
    await expect(quantity).toHaveFocus();
    await userEvent.clear(quantity);
    await userEvent.tab();
    await expect(quantity).toHaveAccessibleDescription("How many?");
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
    const cell = (name: string) => canvas.getByRole("textbox", { name });
    await userEvent.click(cell("Name of Oak worktop"));
    paste(cell("Name of Oak worktop"), '"Ash ""top"""\tm\t4\t200\n"Deep\nsink"\tpiece\t2\t999\r\n');
    await waitFor(() => expect(cell('Name of Ash "top"')).toHaveFocus());
    await expect(cell('Price of Ash "top"')).toHaveValue("200.00");
    await expect(canvas.getByRole("status")).toHaveTextContent("7 cells pasted");
    const sink = canvas.getAllByRole("row").at(-2);
    await expect(sink).toHaveTextContent("280.00");
    // All of it is one step back, also from the cell it was pasted in.
    await userEvent.keyboard("{Control>}z{/Control}");
    await expect(cell("Price of Oak worktop")).toHaveValue("310.00");
    await userEvent.keyboard("{Control>}{Shift>}z{/Shift}{/Control}");
    await expect(cell('Price of Ash "top"')).toHaveValue("200.00");
    // One text is only pasted into the cell.
    await expect(paste(cell('Name of Ash "top"'), "Beech")).toBe(true);
  },
};

/** A word is one step, not one for each letter. */
export const Undo: Story = {
  play: async ({ canvas, userEvent }) => {
    const unit = canvas.getByRole("textbox", { name: "Unit of Mixer tap" });
    await userEvent.clear(unit);
    await userEvent.type(unit, "box");
    await userEvent.click(canvas.getByRole("button", { name: "Undo" }));
    await expect(unit).toHaveValue("piece");
    await expect(canvas.getByRole("button", { name: "Undo" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Redo" }));
    await expect(unit).toHaveValue("box");
  },
};
