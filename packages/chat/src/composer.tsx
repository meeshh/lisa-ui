"use client";
import { cn } from "@lisa-ui/react/cn";
import { IconButton } from "@lisa-ui/react/icon-button";
import { ArrowUp, Square } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

const LABELS = { send: "Send", stop: "Stop" };
export type ChatComposerLabels = typeof LABELS;

export interface ChatComposerProps
  extends Omit<ComponentProps<"textarea">, "value" | "onChange" | "children"> {
  "aria-label": string;
  value: string;
  onValueChange: (value: string) => void;
  /** Enter or the button, once there is something to send. The app empties the field. */
  onSend: () => void;
  /** An answer is being written. Typing ahead goes on, and the button stops it instead. */
  working?: boolean;
  onStop?: () => void;
  /** It was sent, or stopped, and that is on its way. */
  busy?: boolean;
  /** Nothing can be sent now, such as while a question waits for its answer. */
  blocked?: boolean;
  /** Can be sent without text, such as when a picture goes along. */
  sendable?: boolean;
  /** Over the field: what goes along, such as a file. */
  attached?: ReactNode;
  /** `IconButton`s before the field, such as one that adds a file. */
  start?: ReactNode;
  /** `IconButton`s after it, before the one that sends. */
  end?: ReactNode;
  labels?: Partial<ChatComposerLabels>;
  /** Of the whole, such as the room around it. */
  className?: string;
}
const BUTTONS =
  "flex h-12 shrink-0 items-center gap-1 self-end pointer-coarse:h-14 [&_button]:rounded-full";

/** The field to write in. Enter sends, and Shift Enter starts a line. As high as what is in it. */
export const ChatComposer = ({
  value,
  onValueChange,
  onSend,
  working = false,
  onStop,
  busy = false,
  blocked = false,
  sendable = false,
  attached,
  start,
  end,
  labels,
  className,
  onKeyDown,
  ...props
}: ChatComposerProps) => {
  const words = { ...LABELS, ...labels };
  const ready = (sendable || Boolean(value.trim())) && !working && !busy && !blocked;
  const send = () => {
    if (ready) onSend();
  };
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        send();
      }}
      className={cn(
        "relative shrink-0 rounded-xl border border-field bg-surface transition-shadow has-[textarea:focus]:border-primary has-[textarea:focus]:ring-1 has-[textarea:focus]:ring-primary",
        className,
      )}
    >
      {attached ? (
        <div className="flex min-h-10 items-center gap-2 border-b border-line py-1 ps-4 pe-2 [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-soft">
          {attached}
        </div>
      ) : null}
      <div className="flex min-w-0">
        {start ? <div className={cn(BUTTONS, "ps-2")}>{start}</div> : null}
        <textarea
          dir="auto"
          rows={1}
          {...props}
          value={value}
          onChange={({ target }) => onValueChange(target.value)}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            // Enter also ends a word in Japanese or Chinese.
            if (event.defaultPrevented || event.nativeEvent.isComposing) return;
            if (event.key !== "Enter" || event.shiftKey) return;
            event.preventDefault();
            send();
          }}
          className={cn(
            "field-sizing-content block max-h-60 min-h-12 min-w-0 flex-1 resize-none bg-transparent py-[calc((3rem-1lh)/2)] pe-2 outline-none placeholder:text-soft pointer-coarse:min-h-14 pointer-coarse:py-[calc((3.5rem-1lh)/2)]",
            start ? "ps-2" : "ps-4",
          )}
        />
        <div className={cn(BUTTONS, "pe-2")}>
          {end}
          {working && onStop ? (
            <IconButton
              label={words.stop}
              busy={busy}
              onClick={onStop}
              className="bg-danger/15 text-danger hover:bg-danger/25 hover:text-danger"
            >
              {busy ? null : <Square aria-hidden className="size-3! fill-current" />}
            </IconButton>
          ) : (
            <IconButton
              type="submit"
              label={words.send}
              busy={busy}
              disabled={!ready}
              className="bg-primary-fill text-on-primary hover:bg-primary-hover hover:text-on-primary data-disabled:bg-raised data-disabled:text-soft data-disabled:opacity-100"
            >
              {busy ? null : <ArrowUp aria-hidden />}
            </IconButton>
          )}
        </div>
      </div>
      {working ? (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-3 bottom-0 h-0.5 overflow-hidden rounded-full"
        >
          <span className="absolute inset-y-0 w-2/5 animate-waiting bg-linear-to-r from-transparent via-primary to-transparent motion-reduce:hidden" />
        </span>
      ) : null}
    </form>
  );
};
