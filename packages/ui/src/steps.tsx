import { Check, X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "./cn.tsx";

export interface Step {
  name: string;
  state: "done" | "now" | "later" | "stopped";
  /** At the end of its line, such as a number or a link. */
  detail?: ReactNode;
}
export interface StepsProps {
  label: string;
  /** At the end of the first line, such as "2 of 5 done". */
  summary?: ReactNode;
  steps: readonly Step[];
  /** What a screen reader says of a step that has only a tick or a cross. */
  words?: { done: string; stopped: string };
}
const DOTS = {
  done: "bg-success/14 text-success",
  now: "bg-primary text-on-fill",
  later: "text-soft inset-ring inset-ring-field",
  stopped: "bg-danger/14 text-danger",
};
const MARKS = { done: <Check />, stopped: <X /> };

const Dot = ({ state, number }: { state: Step["state"]; number: number }) => (
  <span
    aria-hidden
    className={cn(
      // Whole pixels, and a line that takes no room, or the number is off its middle.
      "grid size-[20px] shrink-0 place-items-center rounded-full text-[12px] leading-none font-medium tabular-nums [&_svg]:size-3",
      DOTS[state],
    )}
  >
    {state === "done" || state === "stopped" ? MARKS[state] : number}
  </span>
);

const Spoken = ({ word }: { word: string | undefined }) =>
  word ? <span className="sr-only">, {word}</span> : null;

/** The line to a step is filled once it got there. */
const Line = ({ to }: { to: Step["state"] }) => (
  <span
    aria-hidden
    className={cn(
      "absolute start-[calc(0.5rem+9px)] top-[calc(0.5rem+22px)] -bottom-[calc(0.5rem-2px)] w-[2px] rounded-full",
      to === "later" ? "bg-line" : "bg-success/50",
    )}
  />
);

/** How far something has come. Its numbers are only drawn: the list has its own. */
export const Steps = ({
  label,
  summary,
  steps,
  words = { done: "done", stopped: "stopped" },
}: StepsProps) => (
  <div>
    <p className="flex items-baseline justify-between gap-4 px-2 pt-1 pb-2">
      <span className="font-semibold">{label}</span>
      {summary ? <span className="text-[0.85em] text-soft tabular-nums">{summary}</span> : null}
    </p>
    <ol aria-label={label}>
      {steps.map(({ name, state, detail }, at) => {
        const next = steps[at + 1];
        return (
          <li
            key={name}
            aria-current={state === "now" ? "step" : undefined}
            className={cn(
              "relative flex items-start gap-3 rounded-lg p-2 leading-[20px]",
              state === "now" && "bg-primary/8",
            )}
          >
            <Dot state={state} number={at + 1} />
            {next ? <Line to={next.state} /> : null}
            <span
              className={cn(
                "shrink-0",
                state === "now" && "font-medium text-primary",
                state === "later" && "text-soft",
              )}
            >
              {name}
              <Spoken word={state === "done" || state === "stopped" ? words[state] : undefined} />
            </span>
            {detail ? (
              <span className="ms-auto min-w-0 text-end text-[0.9em] text-soft">{detail}</span>
            ) : null}
          </li>
        );
      })}
    </ol>
  </div>
);
