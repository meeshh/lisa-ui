import { Button } from "@lisa-ui/react/button";
import { IconButton } from "@lisa-ui/react/icon-button";
import { Panel } from "@lisa-ui/react/panel";
import { ShortcutSheet, Shortcuts, useShortcuts } from "@lisa-ui/react/shortcuts";
import { TextArea } from "@lisa-ui/react/text-area";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ListChecks, Redo2, Trash2, Undo2 } from "lucide-react";
import { useState } from "react";
import { expect, fireEvent, waitFor, within } from "storybook/test";
import { ActionsCell, CurrencyCell, NumberCell, TextCell } from "./cells.tsx";
import {
  DataSheet,
  type RowOption,
  SheetCell,
  type SheetColumn,
  SheetDetails,
  type SheetEdge,
  SheetRow,
} from "./datasheet.tsx";
import { HandleCell } from "./handle-cell.tsx";
import { SheetKeyHints, SheetKeys } from "./keys.tsx";
import {
  chooseOption,
  keepChoices,
  moveRows,
  type OptionRow,
  parentOf,
  type RowMove,
  removeRows,
} from "./rows.tsx";
import { useUndo } from "./undo.tsx";

const COLUMNS: SheetColumn[] = [
  {
    ...{ id: "handle", name: "Move and select", width: 58, fixed: true, handle: true },
    ...{ hiddenName: true, pinned: "start" },
  },
  { id: "name", name: "Name", width: 240, main: true, pinned: "start", typed: true },
  { id: "quantity", name: "Quantity", width: 96, numeric: true, typed: true },
  { id: "price", name: "Unit price", width: 116, numeric: true, typed: true },
  { id: "amount", name: "Amount", width: 124, numeric: true },
  { id: "actions", name: "Actions", width: 48, fixed: true, hiddenName: true, pinned: "end" },
];

// Stands for the app: what the rows are, and what a move means for them.
interface Line extends OptionRow {
  name: string;
  quantity: number | null;
  price: number | null;
  note: string;
}
const item = (id: string, name: string, level: number, price: number): Line => ({
  ...{ id, name, level, price, quantity: 1, note: "" },
});
const section = (id: string, name: string, level: number): Line => ({
  ...{ ...item(id, name, level, 0), holds: true },
});
const LINES: Line[] = [
  section("kitchen", "Kitchen", 0),
  { ...section("worktop", "Worktop", 1), choice: true },
  { ...item("oak", "Oak", 2, 620), chosen: true },
  item("steel", "Steel", 2, 540),
  item("stone", "Stone", 2, 980),
  item("sink", "Sink", 1, 140),
  item("tap", "Mixer tap", 1, 85),
  section("lighting", "Lighting", 0),
  item("lamp", "Ceiling lamp", 1, 45),
  item("delivery", "Delivery", 0, 60),
];
const isOption = (lines: Line[], { id }: Line) => Boolean(parentOf(lines, id)?.choice);
const inside = (lines: Line[], { id }: Line) =>
  lines.filter((one) => parentOf(lines, one.id)?.id === id);
/** Of several options only the one that is chosen counts. */
const amountOf = (lines: Line[], line: Line): number =>
  line.holds
    ? inside(lines, line)
        .filter((one) => !line.choice || one.chosen)
        .reduce((sum, one) => sum + amountOf(lines, one), 0)
    : (line.quantity ?? 0) * (line.price ?? 0);
const isShown = (lines: Line[], closed: ReadonlySet<string>, line: Line): boolean => {
  const above = parentOf(lines, line.id);
  return !above || (!closed.has(above.id) && isShown(lines, closed, above));
};
const edgeOf = (lines: Line[], line: Line): SheetEdge | undefined => {
  if (line.holds) return line.level ? 2 : 1;
  const above = parentOf(lines, line.id);
  return above && edgeOf(lines, above);
};
const toggled = (all: ReadonlySet<string>, id: string): ReadonlySet<string> =>
  new Set(all.has(id) ? [...all].filter((one) => one !== id) : [...all, id]);

const LOCALE = "en-US";
interface LineRowProps {
  line: Line;
  lines: Line[];
  open: boolean;
  detailed: boolean;
  onOpenChange: () => void;
  onDetails: () => void;
  onChange: (part: Partial<Line>) => void;
  onChoose: () => void;
}
const LineRow = ({ line, lines, detailed, onDetails, onChange, ...props }: LineRowProps) => {
  const { id, name, level, holds } = line;
  const above = parentOf(lines, id);
  const option: RowOption | undefined = above?.choice
    ? {
        ...{ chosen: Boolean(line.chosen), onChoose: props.onChoose, group: above.id },
        "aria-label": `Take ${name}`,
      }
    : undefined;
  const edge = edgeOf(lines, line);
  const money = { currency: "USD", locale: LOCALE };
  return (
    <>
      <SheetRow
        rowId={id}
        level={level}
        edge={edge}
        option={option}
        {...(holds
          ? { heading: true, open: props.open, onOpenChange: props.onOpenChange }
          : { onDetails })}
      >
        <HandleCell column="handle" />
        <TextCell
          column="name"
          aria-label={`Name of ${name}`}
          toggleLabel={`Show what is in ${name}`}
          value={name}
          onValueChange={(next) => onChange({ name: next })}
          end={line.choice ? <bdi>{`1 of ${inside(lines, line).length}`}</bdi> : undefined}
        />
        {holds ? (
          <>
            <SheetCell column="quantity" />
            <SheetCell column="price" />
          </>
        ) : (
          <>
            <NumberCell
              column="quantity"
              aria-label={`Quantity of ${name}`}
              value={line.quantity}
              onValueChange={(quantity) => onChange({ quantity })}
            />
            <CurrencyCell
              {...money}
              column="price"
              aria-label={`Price of ${name}`}
              value={line.price}
              onValueChange={(price) => onChange({ price })}
            />
          </>
        )}
        <CurrencyCell
          {...money}
          column="amount"
          aria-label={`Amount of ${name}`}
          value={amountOf(lines, line)}
        />
        <ActionsCell column="actions">
          {holds ? null : (
            <IconButton label={`Details of ${name}`} aria-expanded={detailed} onClick={onDetails}>
              <ListChecks aria-hidden />
            </IconButton>
          )}
        </ActionsCell>
      </SheetRow>
      {detailed ? (
        <SheetDetails aria-label={`Details of ${name}`} edge={edge}>
          <div className="p-3">
            <TextArea
              aria-label={`Note on ${name}`}
              placeholder="A note for whoever fits it"
              value={line.note}
              onChange={({ target }) => onChange({ note: target.value })}
            />
          </div>
        </SheetDetails>
      ) : null}
    </>
  );
};

const Quote = () => {
  const [lines, setLines] = useState(LINES);
  const [closed, setClosed] = useState<ReadonlySet<string>>(new Set());
  const [detailed, setDetailed] = useState<ReadonlySet<string>>(new Set());
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [help, setHelp] = useState(false);
  const { apply, undo, redo, canUndo, canRedo } = useUndo({
    value: lines,
    onValueChange: setLines,
  });
  useShortcuts([{ keys: "?", name: "Show all keys", group: "Page", run: () => setHelp(true) }]);
  const change = (id: string, part: Partial<Line>) =>
    apply(
      (now) => now.map((one) => (one.id === id ? { ...one, ...part } : one)),
      `${id} ${Object.keys(part)}`,
    );
  const remove = (ids: Iterable<string>) => {
    apply((now) => keepChoices(removeRows(now, ids)));
    setSelected(new Set());
  };
  return (
    <Panel flush>
      <div className="flex min-h-12 items-center gap-1 border-b border-line px-2">
        <IconButton label="Undo" onClick={undo} disabled={!canUndo}>
          <Undo2 aria-hidden />
        </IconButton>
        <IconButton label="Redo" onClick={redo} disabled={!canRedo}>
          <Redo2 aria-hidden />
        </IconButton>
        {selected.size ? (
          <Button variant="ghost" className="ms-auto" onClick={() => remove(selected)}>
            <Trash2 aria-hidden /> Delete what is selected
          </Button>
        ) : null}
      </div>
      <SheetKeys main>
        <DataSheet
          aria-label="Quote"
          columns={COLUMNS}
          rows={lines}
          onMove={(move) => apply((now) => keepChoices(moveRows(now, move), now))}
          // An option stands for itself: no choice goes into another one.
          canMove={(move: RowMove) => {
            const moved = moveRows(lines, move);
            return !moved.some((one) => one.choice && isOption(moved, one));
          }}
          selected={selected}
          onSelectedChange={setSelected}
          onRemove={remove}
          // Every quote needs its delivery.
          canRemove={(ids) => !ids.includes("delivery")}
          onUndo={undo}
          onRedo={redo}
          className="max-h-[70vh]"
        >
          {lines
            .filter((one) => isShown(lines, closed, one))
            .map((one) => (
              <LineRow
                key={one.id}
                line={one}
                lines={lines}
                open={!closed.has(one.id)}
                detailed={detailed.has(one.id)}
                onOpenChange={() => setClosed(toggled(closed, one.id))}
                onDetails={() => setDetailed(toggled(detailed, one.id))}
                onChange={(part) => change(one.id, part)}
                onChoose={() => apply((now) => chooseOption(now, one.id))}
              />
            ))}
        </DataSheet>
        <div className="@container border-t border-line px-3 py-2">
          <SheetKeyHints />
        </div>
      </SheetKeys>
      <ShortcutSheet open={help} onOpenChange={setHelp} />
    </Panel>
  );
};

// A whole one with an app around it: there is nothing to set.
const meta = {
  title: "Datasheet/Moving",
  parameters: { layout: "fullscreen", controls: { disable: true } },
  render: () => (
    <Shortcuts>
      <Quote />
    </Shortcuts>
  ),
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
type Canvas = ReturnType<typeof within>;

export const Playground: Story = { tags: ["themes"] };

/** Every row by its name and how deep it is; the option that is chosen has a star. */
const order = (canvas: Canvas) =>
  canvas
    .getAllByRole("row")
    .filter((row: HTMLElement) => row.hasAttribute("data-row-id"))
    .map((row: HTMLElement) => {
      const radio = within(row).queryByRole("radio") as HTMLInputElement | null;
      const level = Number(row.getAttribute("aria-level")) - 1;
      return `${"-".repeat(level)}${row.dataset.rowId}${radio?.checked ? "*" : ""}`;
    })
    .join(" ");
const rowOf = (canvas: Canvas, id: string) =>
  canvas.getAllByRole("row").find((row: HTMLElement) => row.dataset.rowId === id) as HTMLElement;
const START = "kitchen -worktop --oak* --steel --stone -sink -tap lighting -lamp delivery";

/** Alt and an arrow. Up and down stay in what the row is in; to the side it goes in or out. */
export const MovingByKeyboard: Story = {
  play: async ({ canvas, userEvent }) => {
    await expect(order(canvas)).toBe(START);
    rowOf(canvas, "tap").focus();
    await userEvent.keyboard("{Alt>}{ArrowUp}{/Alt}");
    await expect(order(canvas)).toBe(
      "kitchen -worktop --oak* --steel --stone -tap -sink lighting -lamp delivery",
    );
    await expect(rowOf(canvas, "tap")).toHaveFocus();
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Mixer tap moved, now 2 of 3 in Kitchen",
    );
    // Into what stands before it, and out again.
    await userEvent.keyboard("{Alt>}{ArrowRight}{/Alt}");
    await expect(order(canvas)).toBe(
      "kitchen -worktop --oak* --steel --stone --tap -sink lighting -lamp delivery",
    );
    await userEvent.keyboard("{Alt>}{ArrowLeft}{ArrowLeft}{/Alt}");
    await expect(order(canvas)).toBe(
      "kitchen -worktop --oak* --steel --stone -sink tap lighting -lamp delivery",
    );
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Mixer tap moved out of Kitchen, now 2 of 4",
    );
    // A section takes along what is in it, and there is nothing further up.
    rowOf(canvas, "lighting").focus();
    await userEvent.keyboard("{Alt>}{ArrowUp}{ArrowUp}{ArrowUp}{/Alt}");
    await expect(order(canvas)).toBe(
      "lighting -lamp kitchen -worktop --oak* --steel --stone -sink tap delivery",
    );
    await expect(canvas.getByRole("status")).toHaveTextContent("Lighting can't go there");
  },
};

/** What has to stay isn't deleted, and that is said. */
export const HasToStay: Story = {
  play: async ({ canvas, userEvent }) => {
    rowOf(canvas, "delivery").focus();
    await userEvent.keyboard("{Delete}");
    await expect(order(canvas)).toBe(START);
    await expect(canvas.getByRole("status")).toHaveTextContent("Delivery can't be deleted");
    await userEvent.keyboard("{ArrowUp}{Delete}");
    await expect(order(canvas)).toBe(START.replace(" -lamp", ""));
  },
};

/** One option is always chosen: what leaves its choice is a row like any other. */
export const Options: Story = {
  play: async ({ canvas, userEvent }) => {
    // The one that is chosen leaves, and the first that is left takes over.
    rowOf(canvas, "oak").focus();
    await userEvent.keyboard("{Alt>}{ArrowLeft}{/Alt}");
    await expect(order(canvas)).toBe(
      "kitchen -worktop --steel* --stone -oak -sink -tap lighting -lamp delivery",
    );
    // Back in it is one more, and doesn't take over.
    await userEvent.keyboard("{Alt>}{ArrowRight}{/Alt}");
    await expect(order(canvas)).toBe(
      "kitchen -worktop --steel* --stone --oak -sink -tap lighting -lamp delivery",
    );
    await userEvent.click(canvas.getByRole("radio", { name: "Take Oak" }));
    await expect(order(canvas)).toContain("--steel --stone --oak*");
    // Each was one step.
    await userEvent.click(canvas.getByRole("button", { name: "Undo" }));
    await userEvent.click(canvas.getByRole("button", { name: "Undo" }));
    await userEvent.click(canvas.getByRole("button", { name: "Undo" }));
    await expect(order(canvas)).toBe(START);
    // Deleting the one that is chosen leaves another one chosen.
    rowOf(canvas, "oak").focus();
    await userEvent.keyboard("{Delete}");
    await expect(order(canvas)).toContain("-worktop --steel* --stone");
    await expect(rowOf(canvas, "steel")).toHaveFocus();
  },
};

const middle = (element: Element) => {
  const { left, top, width, height } = element.getBoundingClientRect();
  return { clientX: left + width / 2, clientY: top + height / 2 };
};
const frame = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
/** Drags a row to a height in another one, from 0 at its top to 1, and as many levels to the side. */
const drag = async (canvas: Canvas, id: string, to: string, share: number, deeper = 0) => {
  const grip = within(rowOf(canvas, id)).getByRole("button", { name: /^Move/ });
  const from = middle(grip);
  // There is no real pointer to hold on to in a test.
  grip.setPointerCapture = () => {};
  const { top, height } = rowOf(canvas, to).getBoundingClientRect();
  const at = { clientX: from.clientX + deeper * 18, clientY: top + height * share };
  await fireEvent.pointerDown(grip, { ...from, button: 0, pointerId: 1 });
  await fireEvent.pointerMove(grip, { ...at, pointerId: 1 });
  await frame();
  return {
    drop: async () => {
      await fireEvent.pointerUp(grip, { ...at, pointerId: 1 });
      await frame();
    },
  };
};

/** Straight down a row stays as deep as it is; to the side it goes in or out. */
export const Dragging: Story = {
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const line = () => canvasElement.querySelector("[data-sheet-drop]");
    await step("among its options it stays one", async () => {
      const { drop } = await drag(canvas, "oak", "stone", 0.9);
      await expect(line()).toBeVisible();
      await drop();
      await expect(line()).toBeNull();
      await expect(order(canvas)).toContain("-worktop --steel --stone --oak* -sink");
    });
    await step("the last one to the side leaves", async () => {
      await (await drag(canvas, "oak", "oak", 0.5, -1)).drop();
      await expect(order(canvas)).toContain("-worktop --steel* --stone -oak -sink");
    });
    await step("onto a section it goes in at the end", async () => {
      await (await drag(canvas, "oak", "lighting", 0.5)).drop();
      await expect(order(canvas)).toContain("lighting -lamp -oak delivery");
    });
    await step("a choice doesn't go into itself, and takes its options along", async () => {
      await (await drag(canvas, "worktop", "lamp", 0.1)).drop();
      await expect(order(canvas)).toBe(
        "kitchen -sink -tap lighting -worktop --steel* --stone -lamp -oak delivery",
      );
    });
    await step("Escape leaves everything as it was", async () => {
      const before = order(canvas);
      const { drop } = await drag(canvas, "sink", "delivery", 0.9);
      await userEvent.keyboard("{Escape}");
      await expect(line()).toBeNull();
      await drop();
      await expect(order(canvas)).toBe(before);
    });
  },
};

/** For who can't drag: the grip opens a menu with the same, and says where a row would go. */
export const Menu: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Move Steel" }));
    const out = await page.findByRole("menuitem", { name: /^Out of Worktop/ });
    await expect(page.getByRole("menuitem", { name: /^Into the row above/ })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await userEvent.click(out);
    await expect(order(canvas)).toContain("-worktop --oak* --stone -steel -sink");
    await waitFor(() => expect(rowOf(canvas, "steel")).toHaveFocus());
  },
};

/** Space ticks a row, Shift and an arrow go on from there, and what is ticked goes together. */
export const Selecting: Story = {
  play: async ({ canvas, userEvent }) => {
    const box = (name: string) => canvas.getByRole("checkbox", { name: `Select ${name}` });
    rowOf(canvas, "sink").focus();
    await userEvent.keyboard(" {Shift>}{ArrowDown}{/Shift}");
    await expect(box("Sink")).toBeChecked();
    await expect(box("Mixer tap")).toBeChecked();
    await expect(box("Kitchen")).toBePartiallyChecked();
    await expect(rowOf(canvas, "tap")).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{Alt>}{ArrowLeft}{/Alt}");
    await expect(order(canvas)).toBe(
      "kitchen -worktop --oak* --steel --stone sink tap lighting -lamp delivery",
    );
    await userEvent.keyboard("{Escape}");
    await expect(box("Sink")).not.toBeChecked();
    // With a section comes what is in it, and it isn't whole without one of them.
    await userEvent.click(box("Worktop"));
    await expect(box("Stone")).toBeChecked();
    await userEvent.click(box("Oak"));
    await expect(box("Worktop")).not.toBeChecked();
    await userEvent.click(canvas.getByRole("button", { name: /^Delete/ }));
    await expect(order(canvas)).toBe("kitchen -worktop --oak* sink tap lighting -lamp delivery");
    await userEvent.click(canvas.getByRole("checkbox", { name: "Select all rows" }));
    await expect(box("Delivery")).toBeChecked();
  },
};

/** The arrows go into the table from nowhere in particular, and Escape goes back step by step. */
export const IntoTheTable: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    const hints = () => canvas.getByRole("list", { name: "Keys for this table" });
    await waitFor(() => expect(hints()).toHaveTextContent("Go into the table"));
    await userEvent.keyboard("{ArrowDown}");
    await expect(rowOf(canvas, "kitchen")).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await expect(rowOf(canvas, "oak")).toHaveFocus();
    await waitFor(() => expect(hints()).toHaveTextContent("Move row"));
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByRole("textbox", { name: "Name of Oak" })).toHaveFocus();
    await waitFor(() => expect(hints()).toHaveTextContent("Back to the row"));
    await userEvent.keyboard("{Escape}");
    await expect(rowOf(canvas, "oak")).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await expect(canvasElement.ownerDocument.body).toHaveFocus();
    // Back to where it was.
    await userEvent.keyboard("{ArrowUp}");
    await expect(rowOf(canvas, "oak")).toHaveFocus();
    await userEvent.keyboard("?");
    const list = await page.findByRole("dialog", { name: "Keyboard shortcuts" });
    await expect(within(list).getByText("Move in or out")).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(page.queryByRole("dialog")).toBeNull());
  },
};

/** Alt Enter opens what a row has no columns for, and Escape goes back to the row. */
export const Details: Story = {
  play: async ({ canvas, userEvent }) => {
    rowOf(canvas, "sink").focus();
    await userEvent.keyboard("{Alt>}{Enter}{/Alt}");
    const note = canvas.getByRole("textbox", { name: "Note on Sink" });
    await userEvent.type(note, "Left of the window{Escape}");
    await expect(rowOf(canvas, "sink")).toHaveFocus();
    // They go along.
    await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");
    await expect(rowOf(canvas, "sink").nextElementSibling).toContainElement(
      canvas.getByRole("textbox", { name: "Note on Sink" }),
    );
    await userEvent.keyboard("{Alt>}{Enter}{/Alt}");
    await expect(canvas.queryByRole("textbox", { name: "Note on Sink" })).toBeNull();
  },
};
