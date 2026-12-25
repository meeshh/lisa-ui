"use client";
import { cn } from "@lisa-ui/react/cn";
import { Kbd } from "@lisa-ui/react/kbd";
import { Menu, MenuItem } from "@lisa-ui/react/menu";
import { GripVertical, IndentDecrease, IndentIncrease, MoveDown, MoveUp } from "lucide-react";
import { use, useRef, useState } from "react";
import { SheetCell } from "./datasheet.tsx";
import { RowContext, Tools } from "./internal/context.ts";
import { LINE } from "./internal/line.ts";
import type { RowTools } from "./internal/row-tools.ts";
import type { RowStep } from "./rows.tsx";

const STEPS = [
  { step: "up", icon: MoveUp, keys: "alt+arrowup" },
  { step: "down", icon: MoveDown, keys: "alt+arrowdown" },
  { step: "in", icon: IndentIncrease, keys: "alt+arrowright" },
  { step: "out", icon: IndentDecrease, keys: "alt+arrowleft" },
] as const satisfies readonly { step: RowStep; icon: unknown; keys: string }[];

const wordOf = ({ words, stepOf, nameOf, parentName }: RowTools, id: string, step: RowStep) => {
  if (step === "in") return words.in(nameOf(stepOf(id, "in")?.to));
  return step === "out" ? words.out(parentName(id)) : words[step];
};

/** Dragged it moves the row, and pressed it offers the same in a menu, for who can't drag. */
const Grip = ({ tools, id, name }: { tools: RowTools; id: string; name: string }) => {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  return (
    <Menu
      align="start"
      open={open}
      onOpenChange={setOpen}
      // Where the keys for it are.
      returnTo={() => button.current?.closest("tr")}
      trigger={
        <button
          ref={button}
          type="button"
          // The row has keys for it: no stop of its own for Tab.
          tabIndex={-1}
          aria-label={tools.words.move(name)}
          onPointerDown={(event) => tools.hold(event, id)}
          // Pressing it must not open the menu yet: that may be the start of dragging.
          onMouseDown={(event) => event.preventDefault()}
          onClick={(event) => {
            if (event.detail > 0) setOpen(!open);
          }}
          className={cn(
            "-ms-1.5 grid h-7 w-6 cursor-grab! touch-none place-items-center rounded-md text-soft hover:text-ink active:cursor-grabbing! pointer-coarse:h-10 pointer-coarse:w-8",
            "pointer-fine:opacity-0 pointer-fine:group-focus-within/row:opacity-100 pointer-fine:group-hover/row:opacity-100 data-popup-open:opacity-100",
          )}
        >
          <GripVertical aria-hidden className="size-4" />
        </button>
      }
    >
      {STEPS.map(({ step, icon: Icon, keys }) => (
        <MenuItem key={step} disabled={!tools.stepOf(id, step)} onClick={() => tools.go(id, step)}>
          <Icon aria-hidden className={step === "in" || step === "out" ? "rtl:-scale-x-100" : ""} />
          <span className="max-w-64 flex-1 truncate">{wordOf(tools, id, step)}</span>
          <Kbd keys={keys} />
        </MenuItem>
      ))}
    </Menu>
  );
};

export interface HandleCellProps {
  /** Best the first one, pinned at the start: `{ width: 58, fixed: true, handle: true }`. */
  column: string;
}
/** To grab the row and to select it, whichever of the two the `DataSheet` is set up for. */
export const HandleCell = ({ column }: HandleCellProps) => {
  const tools = use(Tools);
  const id = use(RowContext)?.id;
  const many = useRef(false);
  if (!tools || id === undefined) return <SheetCell column={column} />;
  const name = tools.nameOf(id) ?? "";
  return (
    <SheetCell column={column} flush>
      <span className={cn(LINE, "flex items-center justify-between ps-2 pe-2.5")}>
        {tools.moves ? <Grip tools={tools} id={id} name={name} /> : null}
        {tools.selects ? (
          <input
            type="checkbox"
            tabIndex={-1}
            aria-label={tools.words.select(name)}
            checked={tools.selected.has(id)}
            ref={(box) => {
              if (box) box.indeterminate = tools.partly(id);
            }}
            onClick={(event) => {
              many.current = event.shiftKey;
            }}
            onChange={({ target }) => tools.select(id, target.checked, many.current)}
            className="ms-auto size-4"
          />
        ) : null}
      </span>
    </SheetCell>
  );
};
