import { Button } from "@lisa-ui/react/button";
import { IconButton } from "@lisa-ui/react/icon-button";
import { Panel } from "@lisa-ui/react/panel";
import { ShortcutSheet, Shortcuts, useShortcuts } from "@lisa-ui/react/shortcuts";
import { TextArea } from "@lisa-ui/react/text-area";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ListChecks, Redo2, Trash2, Undo2 } from "lucide-react";
import { useState } from "react";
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

export const Playground: Story = {};
