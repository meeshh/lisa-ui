"use client";
import { Button } from "@lisa-ui/react/button";
import { cn } from "@lisa-ui/react/cn";
import { Check, CircleAlert } from "lucide-react";
import { type ReactNode, useId } from "react";

const LABELS = {
  approve: "Approve",
  decline: "Don't",
  running: "Working on it",
  done: "Done",
  declined: "Not done",
  failed: "Failed",
};
export type ChatActionLabels = typeof LABELS;

export interface ChatActionProps {
  title: ReactNode;
  /** `waiting` asks for a yes or a no. */
  state: "waiting" | "running" | "done" | "declined" | "failed";
  /** Exactly what happens, a line for each thing. */
  lines?: readonly string[];
  onApprove?: () => void;
  onDecline?: () => void;
  /** The answer is on its way, so it can't be given again. */
  busy?: boolean;
  /** What came of it, instead of the usual word. May be a link. */
  result?: ReactNode;
  labels?: Partial<ChatActionLabels>;
  className?: string;
}
/** Something that changes: what will happen, a yes or no before it does, and what came of it. */
export const ChatAction = ({
  title,
  state,
  lines = [],
  onApprove,
  onDecline,
  busy = false,
  result,
  labels,
  className,
}: ChatActionProps) => {
  const id = useId();
  const words = { ...LABELS, ...labels };
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset is for a form, and a section would be a landmark for each
    <div
      role="group"
      aria-labelledby={id}
      className={cn(
        "min-w-0 rounded-xl border bg-surface",
        state === "waiting" ? "border-tertiary" : "border-line",
        className,
      )}
    >
      <div className="grid gap-1 px-3 py-2.5">
        <h3 id={id} className="font-medium">
          <bdi>{title}</bdi>
        </h3>
        {lines.length ? (
          <ul className="grid gap-1 text-soft">
            {lines.map((line) => (
              <li key={line} className="break-words">
                <bdi>{line}</bdi>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <div className="flex min-h-11 items-center gap-2 border-t border-line px-3 py-2">
        {state === "waiting" ? (
          <>
            <Button
              size="small"
              variant="primary"
              busy={busy}
              onClick={onApprove}
              className="pointer-coarse:h-10"
            >
              {words.approve}
            </Button>
            <Button
              size="small"
              variant="ghost"
              disabled={busy}
              onClick={onDecline}
              className="pointer-coarse:h-10"
            >
              {words.decline}
            </Button>
          </>
        ) : (
          <p
            className={cn(
              "flex min-w-0 items-center gap-1.5 text-soft [&_svg]:size-4 [&_svg]:shrink-0",
              state === "failed" && "text-warning",
            )}
          >
            {state === "done" ? <Check aria-hidden className="text-success" /> : null}
            {state === "failed" ? <CircleAlert aria-hidden /> : null}
            <span className="min-w-0 break-words">{result ?? words[state]}</span>
          </p>
        )}
      </div>
    </div>
  );
};
