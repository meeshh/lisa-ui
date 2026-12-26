"use client";
import type { ComponentProps } from "react";
import { Choice, type ChoiceText } from "./internal/choice.tsx";

interface ChoiceProps extends Omit<ComponentProps<"input">, "type" | "className">, ChoiceText {}
const Box = ({
  type,
  label,
  helperText,
  className,
  ...props
}: ChoiceProps & { type: "checkbox" | "radio" }) => (
  <Choice label={label} helperText={helperText} className={className}>
    {(names) => <input type={type} {...names} {...props} className="size-4" />}
  </Choice>
);

export interface CheckboxProps extends ChoiceProps {
  /** Some of what it stands for is chosen, and some isn't. */
  indeterminate?: boolean;
}
/** Yes or no. */
export const Checkbox = ({ indeterminate = false, ...props }: CheckboxProps) => (
  <Box
    type="checkbox"
    ref={(box: HTMLInputElement | null) => {
      if (box) box.indeterminate = indeterminate;
    }}
    {...props}
  />
);
export interface RadioProps extends ChoiceProps {}
/** One of a few that share a `name`. Put them in a `fieldset` with a `legend`. */
export const Radio = (props: RadioProps) => <Box type="radio" {...props} />;
