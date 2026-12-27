import { cn } from "@lisa-ui/react/cn";
import type { ComponentProps, ReactNode } from "react";

export interface ChatMessageProps {
  /** Who wrote it: the person, at the end in colour, or the other side, at the start. */
  from: "me" | "them";
  /** Read out before it, such as "You". What is seen is the side it stands on. */
  author: string;
  /** Still being written: a screen reader waits until it is done. */
  writing?: boolean;
  /** Beside it, such as a button that says it aloud. */
  actions?: ReactNode;
  /** The face of who wrote it, such as an `Avatar` or a button with one, on the side it stands on. */
  avatar?: ReactNode;
  /** Under it, small: when it was written. */
  time?: ReactNode;
  /** Of the bubble, such as a colour for who wrote it. */
  className?: string;
  /** Of the whole, with the face and the time. */
  rowClassName?: string;
  /** Text of a person keeps its lines. What is formatted goes in a `ChatText`. */
  children: ReactNode;
}
export const ChatMessage = ({
  from,
  author,
  writing = false,
  actions,
  avatar,
  time,
  className,
  rowClassName,
  children,
}: ChatMessageProps) => {
  const mine = from === "me";
  const face = avatar ? <div className="shrink-0">{avatar}</div> : null;
  return (
    <div
      aria-busy={writing || undefined}
      className={cn("flex min-w-0 items-start gap-2", mine && "mt-2 first:mt-0", rowClassName)}
    >
      {mine ? null : face}
      <div className="grid min-w-0 flex-1 gap-1">
        <div className={cn("flex min-w-0 items-end gap-1", mine && "justify-end")}>
          <div
            className={cn(
              "min-w-0 rounded-xl border px-3 py-2 break-words",
              mine
                ? "max-w-[85%] rounded-ee-sm border-primary/30 bg-primary/25"
                : "max-w-full rounded-ss-sm border-line bg-surface",
              className,
            )}
          >
            <span className="sr-only">{author}: </span>
            {typeof children === "string" ? (
              <p dir="auto" className="whitespace-pre-wrap">
                {children}
              </p>
            ) : (
              children
            )}
          </div>
          {actions}
        </div>
        {time ? (
          <div className={cn("px-1 text-[0.85em] text-soft", mine && "text-end")}>{time}</div>
        ) : null}
      </div>
      {mine ? face : null}
    </div>
  );
};

/**
 * Gives the elements in it their look, as Markdown makes them: headings, lists, tables, code. The app
 * turns the text into elements, and decides which links and pictures may be there.
 */
export const ChatText = ({ className, ...props }: ComponentProps<"div">) => (
  <div
    dir="auto"
    {...props}
    className={cn(
      "grid min-w-0 gap-2.5 leading-relaxed break-words [&_h1]:font-semibold [&_h2]:font-semibold [&_h3]:font-medium [&_strong]:font-semibold",
      "[&_ol]:list-decimal [&_ol]:ps-5 [&_ul]:list-disc [&_ul]:ps-5",
      "[&_code]:font-mono [&_code]:text-[0.95em] [&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:bg-raised [&_pre]:p-2.5",
      "[&_blockquote]:border-s-2 [&_blockquote]:border-field [&_blockquote]:ps-3 [&_blockquote]:text-soft",
      "[&_table]:w-full [&_table]:border-collapse [&_table]:text-start [&_th]:border-b [&_th]:border-field [&_th]:py-1 [&_th]:pe-3 [&_th]:text-start [&_th]:align-bottom [&_th]:font-normal [&_th]:text-soft",
      "[&_td]:border-b [&_td]:border-line [&_td]:py-1 [&_td]:pe-3 [&_td]:align-top [&_td]:tabular-nums",
      className,
    )}
  />
);

export interface ChatSpeakerProps {
  /** A face or a sign. */
  icon?: ReactNode;
  children: ReactNode;
}
/** Above the first thing the other side says or does after a question. Each message says it itself. */
export const ChatSpeaker = ({ icon, children }: ChatSpeakerProps) => (
  <p aria-hidden className="mt-1 -mb-1 flex items-center gap-2 font-medium">
    {icon}
    {children}
  </p>
);
