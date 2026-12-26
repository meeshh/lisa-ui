"use client";
import { cn } from "@lisa-ui/react/cn";
import { ArrowUpRight } from "lucide-react";
import { type ReactNode, useId } from "react";

export interface ChatSuggestionsProps {
  /** Over them, such as "Try one of these". */
  title: ReactNode;
  items: readonly string[];
  onPick: (item: string) => void;
  disabled?: boolean;
  className?: string;
}
/** Before the first question: what somebody could ask here. */
export const ChatSuggestions = ({
  title,
  items,
  onPick,
  disabled = false,
  className,
}: ChatSuggestionsProps) => {
  const id = useId();
  return (
    <div className={cn("grid w-full gap-2", className)}>
      <h3 id={id} className="text-center text-soft">
        {title}
      </h3>
      <ul aria-labelledby={id} className="grid gap-2">
        {items.map((item) => (
          <li key={item}>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onPick(item)}
              className="group flex min-h-10 w-full items-center justify-between gap-3 rounded-lg border border-field bg-surface px-3.5 py-2 text-start transition-colors hover:border-soft hover:bg-raised disabled:opacity-45 pointer-coarse:min-h-11"
            >
              <bdi className="min-w-0">{item}</bdi>
              <ArrowUpRight
                aria-hidden
                className="size-4 shrink-0 text-soft group-hover:text-primary rtl:-scale-x-100"
              />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};
