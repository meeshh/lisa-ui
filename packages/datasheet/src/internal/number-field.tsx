import { cn } from "@lisa-ui/react/cn";
import { readNumber, readSum } from "@lisa-ui/utils/numbers";
import {
  type ClipboardEvent,
  type ComponentProps,
  type ReactNode,
  type RefObject,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { decimalMark, toShown, toTyped } from "./format.ts";
import { CellFrame, ReadCell, Slot } from "./frame.tsx";
import { useMergedRefs } from "./refs.ts";

export interface CellBase
  extends Omit<
    ComponentProps<"input">,
    "value" | "onChange" | "type" | "children" | "min" | "max"
  > {
  /** The `id` of its column. */
  column: string;
  /** Which value of which row it is, such as "Quantity of Oak worktop". */
  "aria-label": string;
  /** What is wrong with it, in a few words. */
  error?: string | undefined;
  /** Can't change now, and looks like it. */
  locked?: boolean;
  /** Names the arrow in the main cell. */
  toggleLabel?: string | undefined;
  /** An icon before the content. */
  start?: ReactNode;
  /** An icon after it. */
  end?: ReactNode;
}
export interface NumberBase extends CellBase {
  value: number | null;
  /** Without it the cell only shows what the app worked out. */
  onValueChange?: ((value: number | null) => void) | undefined;
  /** Outside of these it becomes the nearest one when somebody leaves the cell. */
  min?: number;
  max?: number;
  /** Takes sums as well, such as "=3*12". */
  sums?: boolean;
  /** Such as "de-DE". The browser's own by default. */
  locale?: string | undefined;
}
interface NumberFieldProps extends NumberBase {
  decimals: number;
  whole?: boolean;
  /** Its unit or sign: read out after the number. */
  sign?: { text: string; first: boolean } | undefined;
}

/** Letters never get in; what of the rest does goes by the cell. */
const allowed = (sums: boolean, whole: boolean, min = -Infinity) => {
  if (sums) return /^[\d.,\s=+\-*/×÷()]*$/;
  const digits = whole ? "\\d*" : "\\d*[.,]?\\d*";
  return new RegExp(`^${min >= 0 ? "" : "-?"}${digits}$`);
};
const within = (value: number, min = -Infinity, max = Infinity) =>
  Math.min(max, Math.max(min, value));

export const NumberField = (props: NumberFieldProps) => {
  const { column, value, onValueChange, locale, decimals, sign, start, end, toggleLabel } = props;
  const id = useId();
  const shown = value === null ? "" : toShown(value, { locale, decimals });
  const mark = sign ? (
    <Slot key="sign" id={`${id}-sign`}>
      {sign.text}
    </Slot>
  ) : null;
  const places = {
    first: [start ? <Slot key="icon">{start}</Slot> : null, sign?.first ? mark : null],
    last: [sign?.first ? null : mark, end ? <Slot key="icon">{end}</Slot> : null],
  };
  if (props.locked || !onValueChange)
    return (
      <ReadCell
        {...{ column, toggleLabel }}
        numeric
        quiet={Boolean(props.locked)}
        className={props.className}
        start={value === null ? null : places.first}
        end={value === null ? null : places.last}
      >
        {shown}
      </ReadCell>
    );
  return <Typed {...props} {...{ onValueChange, shown, id }} {...places} />;
};

interface TypedProps extends NumberFieldProps {
  onValueChange: (value: number | null) => void;
  shown: string;
  first: ReactNode;
  last: ReactNode;
  id: string;
}
/** Stops what doesn't fit before it is in the field, so that nothing flickers or moves. */
const useKeepOut = (field: RefObject<HTMLInputElement | null>, fits: RegExp) => {
  const now = useRef(fits);
  useLayoutEffect(() => {
    now.current = fits;
  });
  // React's own `onBeforeInput` comes too late in some browsers.
  useEffect(() => {
    const input = field.current;
    const check = (event: InputEvent) => {
      if (!input || event.data === null || event.isComposing) return;
      const { selectionStart: from, selectionEnd: to, value } = input;
      const next = value.slice(0, from ?? 0) + event.data + value.slice(to ?? value.length);
      if (!now.current.test(next)) event.preventDefault();
    };
    input?.addEventListener("beforeinput", check);
    return () => input?.removeEventListener("beforeinput", check);
  }, [field]);
};

/** "$1,200.50" from somewhere else goes in as the number it is. Several cells are the sheet's. */
const pasteNumber = (
  event: ClipboardEvent<HTMLInputElement>,
  fits: RegExp,
  { sums = false, locale }: Pick<NumberBase, "sums" | "locale">,
) => {
  const text = event.clipboardData.getData("text/plain").replace(/\r?\n$/, "");
  if (event.defaultPrevented || /\t|\n/.test(text)) return;
  const number = readNumber(text, decimalMark(locale));
  if (number === null && sums && fits.test(text)) return;
  event.preventDefault();
  if (number === null) return;
  const input = event.currentTarget;
  const from = input.selectionStart ?? 0;
  const to = input.selectionEnd ?? input.value.length;
  const typed = toTyped(number, locale);
  if (!fits.test(input.value.slice(0, from) + typed + input.value.slice(to))) return;
  input.setRangeText(typed, from, to, "end");
  input.dispatchEvent(new InputEvent("input", { bubbles: true }));
};

/** What is read out after the number: its sign, and what is wrong with it. */
const namesOf = (id: string, there: Record<"sign" | "error", boolean>) =>
  (["sign", "error"] as const)
    .filter((part) => there[part])
    .map((part) => `${id}-${part}`)
    .join(" ") || undefined;

/**
 * At rest it reads "1,200.00", and with the keyboard in it "1200", all selected. It keeps what is
 * being typed apart from what that stands for, and Escape brings back what was there.
 */
const Typed = ({
  column,
  value,
  onValueChange,
  min,
  max,
  sums = false,
  whole = false,
  locale,
  shown,
  first,
  last,
  id,
  sign,
  error,
  toggleLabel,
  className,
  ref,
  decimals: _,
  locked: __,
  start: ___,
  end: ____,
  onFocus,
  onBlur,
  onKeyDown,
  onClick,
  onPaste,
  ...props
}: TypedProps) => {
  const own = useRef<HTMLInputElement>(null);
  const merged = useMergedRefs(own, ref);
  const [typed, setTyped] = useState<string | null>(null);
  const [inside, setInside] = useState(false);
  const before = useRef<number | null>(null);
  const fits = allowed(sums, whole, min);
  const read = (text: string) => (sums ? readSum : readNumber)(text, decimalMark(locale));

  // Turning "1,200.00" into "1200" takes the selection away, and so does Escape.
  const untouched = inside && typed === null;
  useLayoutEffect(() => {
    if (untouched) own.current?.select();
  }, [untouched]);
  /** The click that came into the cell, which would put the caret in the number. */
  const entering = useRef(false);
  useKeepOut(own, fits);

  const take = (text: string) => {
    // What a phone's keyboard put in without asking.
    if (!fits.test(text)) return;
    setTyped(text);
    if (!text.trim()) return onValueChange(null);
    const next = read(text);
    if (next !== null) onValueChange(next);
  };
  const rest = inside && value !== null ? toTyped(value, locale) : shown;
  // Nothing has no unit.
  const bare = value === null && !inside;
  const about = namesOf(id, { sign: Boolean(sign) && !bare, error: Boolean(error) });
  return (
    <CellFrame
      {...{ column, toggleLabel, error }}
      errorId={`${id}-error`}
      messageAt={inside ? own : undefined}
      start={bare ? null : first}
      end={bare ? null : last}
    >
      <input
        autoComplete="off"
        inputMode={whole && !sums ? "numeric" : "decimal"}
        {...props}
        ref={merged}
        type="text"
        dir="ltr"
        data-sheet-cell={column}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={about}
        value={typed ?? rest}
        onFocus={(event) => {
          onFocus?.(event);
          before.current = value;
          entering.current = true;
          setInside(true);
        }}
        onClick={(event) => {
          onClick?.(event);
          const { selectionStart, selectionEnd } = event.currentTarget;
          if (entering.current && selectionStart === selectionEnd) event.currentTarget.select();
          entering.current = false;
        }}
        onChange={({ target }) => {
          entering.current = false;
          take(target.value);
        }}
        onPaste={(event) => {
          onPaste?.(event);
          pasteNumber(event, fits, { sums, locale });
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.key !== "Escape" || typed === null || event.defaultPrevented) return;
          // The next one leaves the cell.
          event.preventDefault();
          event.stopPropagation();
          if (value !== before.current) onValueChange(before.current);
          setTyped(null);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          setInside(false);
          setTyped(null);
          if (value !== null && within(value, min, max) !== value)
            onValueChange(within(value, min, max));
        }}
        className={cn(
          "w-full min-w-0 flex-1 bg-transparent text-end tabular-nums outline-none rtl:text-start placeholder:text-soft",
          className,
        )}
      />
    </CellFrame>
  );
};
