"use client";
import { type ComponentProps, type ReactNode, use, useId } from "react";
import { cn } from "./cn.tsx";
import { CELL, InGroup } from "./internal/frame.ts";

interface ChoiceProps extends Omit<ComponentProps<"input">, "type"> {
  label: ReactNode;
  helperText?: ReactNode;
}
const Choice = ({
  type,
  label,
  helperText,
  className,
  ...props
}: ChoiceProps & { type: "checkbox" | "radio" }) => {
  const id = useId();
  return (
    <label
      className={cn(
        "flex items-start gap-2.5",
        use(InGroup) && [CELL, "px-(--cell) py-2.5"],
        className,
      )}
    >
      {/* As high as a line of the label, so the box is level with the first one. */}
      <span className="flex h-[1lh] shrink-0 items-center">
        <input
          type={type}
          aria-labelledby={`${id}-label`}
          aria-describedby={helperText ? `${id}-help` : undefined}
          {...props}
          className="size-4"
        />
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

export interface CheckboxProps extends ChoiceProps {
  /** Some of what it stands for is chosen, and some isn't. */
  indeterminate?: boolean;
}
/** Yes or no. */
export const Checkbox = ({ indeterminate = false, ...props }: CheckboxProps) => (
  <Choice
    type="checkbox"
    ref={(box: HTMLInputElement | null) => {
      if (box) box.indeterminate = indeterminate;
    }}
    {...props}
  />
);
export interface RadioProps extends ChoiceProps {}
/** One of a few that share a `name`. Put them in a `fieldset` with a `legend`. */
export const Radio = (props: RadioProps) => <Choice type="radio" {...props} />;
