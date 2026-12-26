"use client";
import { type ReactNode, use, useId } from "react";
import { cn } from "../cn.tsx";
import { CELL, InGroup } from "./frame.ts";

export interface ChoiceText {
  label: ReactNode;
  helperText?: ReactNode;
  className?: string | undefined;
}
interface ChoiceProps extends ChoiceText {
  /** The control itself, which takes its name and explanation from here. */
  children: (names: {
    "aria-labelledby": string;
    "aria-describedby": string | undefined;
  }) => ReactNode;
}
/** A small control with its words behind it, which can be pressed as well. */
export const Choice = ({ label, helperText, className, children }: ChoiceProps) => {
  const id = useId();
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: the control is what `children` returns
    <label
      className={cn(
        "flex items-start gap-2.5",
        use(InGroup) && [CELL, "px-(--cell) py-2.5"],
        className,
      )}
    >
      {/* As high as a line of the label, so the control is level with the first one. */}
      <span className="flex h-[1lh] shrink-0 items-center">
        {children({
          "aria-labelledby": `${id}-label`,
          "aria-describedby": helperText ? `${id}-help` : undefined,
        })}
      </span>
      <span>
        <span id={`${id}-label`}>{label}</span>
        {helperText ? (
          <span id={`${id}-help`} className="block text-soft">
            {helperText}
          </span>
        ) : null}
      </span>
    </label>
  );
};
