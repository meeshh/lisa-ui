import { cn } from "@lisa-ui/react/cn";
import type { ReactNode } from "react";

export interface ChatStepProps {
  state?: "running" | "done" | "failed";
  /** Said after what failed. */
  failedText?: string;
  /** What it did, in a few words. May be a link to what it found. */
  children: ReactNode;
}
/** Something it looked up or does on the way to an answer: a line, as it is only for who wants to know. */
export const ChatStep = ({
  state = "done",
  failedText = ", without result",
  children,
}: ChatStepProps) => (
  <p className="flex min-w-0 items-baseline gap-2 px-2 text-soft">
    <span
      aria-hidden
      className={cn(
        "size-1.5 shrink-0 -translate-y-px rounded-full bg-field",
        state === "running" && "bg-tertiary motion-safe:animate-pulse",
        state === "failed" && "bg-warning",
      )}
    />
    <span className="min-w-0 break-words">
      <bdi>{children}</bdi>
      {state === "failed" ? failedText : ""}
    </span>
  </p>
);
