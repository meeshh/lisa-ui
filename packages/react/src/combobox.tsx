"use client";
import { Autocomplete } from "@base-ui/react/autocomplete";
import { Field } from "@base-ui/react/field";
import { type KeyboardEvent, type ReactNode, type Ref, useState } from "react";
import { cn } from "./cn.tsx";
import { useControl } from "./internal/frame.ts";
import { POPUP } from "./internal/popup.ts";

export interface ComboboxProps<T> {
  /** What was found for the text. The app searches; nothing is left out here. */
  items: readonly T[];
  itemKey: (item: T) => string;
  children: (item: T) => ReactNode;
  /** What is being typed; empty again once it closes. */
  query: string;
  onQueryChange: (query: string) => void;
  onPick: (item: T) => void;
  /** What is chosen now, shown while nothing is being typed. */
  selected?: string;
  /** For adding one after the other: it stays open after each. */
  stayOpen?: boolean;
  /** What was found belongs to an earlier text. Enter picks nothing until it is up to date. */
  loading?: boolean;
  /** Told when it opens, so that the app only searches while it is. */
  onOpenChange?: (open: boolean) => void;
  /** Under the list, such as a button for a new one. */
  footer?: (close: () => void) => ReactNode;
  loadingText?: ReactNode;
  emptyText?: ReactNode;
  placeholder?: string;
  disabled?: boolean;
  /** Its name, where it isn't in a `FormControl`. */
  "aria-label"?: string;
  inputRef?: Ref<HTMLInputElement>;
  className?: string;
  /** For the list; `className` is the field's. */
  popupClassName?: string;
}

/** Type to search, arrows and Enter to pick. */
export function Combobox<T>({
  items,
  itemKey,
  children,
  query,
  onQueryChange,
  onPick,
  selected = "",
  stayOpen = false,
  loading = false,
  onOpenChange,
  footer,
  loadingText = "Searching…",
  emptyText = "Nothing found",
  placeholder,
  disabled = false,
  inputRef,
  className,
  popupClassName,
  ...props
}: ComboboxProps<T>) {
  const { control, className: look } = useControl();
  const [open, setOpen] = useState(false);
  const change = (next: boolean) => {
    if (next === open) return;
    setOpen(next);
    onOpenChange?.(next);
    if (!next) onQueryChange("");
  };
  const pick = (item: T) => {
    onPick(item);
    // Ready for the next one, without another click.
    if (stayOpen) onQueryChange("");
    else change(false);
  };
  const onKeyDown = (event: KeyboardEvent & { preventBaseUIHandler?: () => void }) => {
    const { key, metaKey, ctrlKey, currentTarget } = event;
    if (key === "Escape" && open) {
      // The list opens with the focus, so Escape leaves both: the page or drawer goes on.
      const around = currentTarget.closest<HTMLElement>("[role=dialog]");
      if (around) around.focus({ preventScroll: true });
      else (currentTarget as HTMLElement).blur();
      return;
    }
    if (key !== "Enter") return;
    // Mod+Enter belongs to the form. And picking from an earlier text would take the wrong thing.
    if (metaKey || ctrlKey) event.preventBaseUIHandler?.();
    else if (open && loading) {
      event.preventBaseUIHandler?.();
      event.preventDefault();
    }
  };
  return (
    <Autocomplete.Root
      items={items}
      itemToStringValue={itemKey}
      mode="none"
      autoHighlight="always"
      open={open}
      onOpenChange={(next, { reason }) => reason !== "item-press" && change(next)}
      value={open ? query : selected}
      onValueChange={(text, { reason }) => {
        if (reason !== "input-change") return;
        onQueryChange(text);
        change(true);
      }}
      disabled={disabled}
    >
      <Field.Control
        {...props}
        data-text=""
        ref={inputRef}
        render={<Autocomplete.Input />}
        placeholder={selected || (placeholder ?? control?.label)}
        autoComplete="off"
        onFocus={() => change(true)}
        onKeyDown={onKeyDown}
        className={cn(look, className)}
      />
      <Autocomplete.Portal>
        <Autocomplete.Positioner
          align="start"
          sideOffset={4}
          collisionPadding={8}
          className="z-(--layer-popup,50)"
        >
          <Autocomplete.Popup
            className={cn(
              POPUP,
              "w-(--anchor-width) min-w-72 overflow-hidden text-ink",
              popupClassName,
            )}
          >
            <Autocomplete.List className="max-h-80 overflow-y-auto p-1 empty:hidden">
              {(item: T) => (
                <Autocomplete.Item
                  key={itemKey(item)}
                  value={item}
                  onClick={() => pick(item)}
                  className="cursor-pointer rounded-sm px-2 py-1.5 outline-none data-highlighted:bg-raised"
                >
                  {children(item)}
                </Autocomplete.Item>
              )}
            </Autocomplete.List>
            <Autocomplete.Status className="px-3 py-2 text-soft empty:hidden">
              {items.length ? null : loading ? loadingText : emptyText}
            </Autocomplete.Status>
            {footer ? (
              <div className="border-t border-line p-1">{footer(() => change(false))}</div>
            ) : null}
          </Autocomplete.Popup>
        </Autocomplete.Positioner>
      </Autocomplete.Portal>
    </Autocomplete.Root>
  );
}
