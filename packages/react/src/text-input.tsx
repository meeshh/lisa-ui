"use client";
import { Field } from "@base-ui/react/field";
import type { ComponentProps } from "react";
import { cn } from "./cn.tsx";
import { useControl } from "./internal/frame.ts";

export interface TextInputProps extends ComponentProps<"input"> {}

/** One line of text. In a `FormControl` its placeholder is the label, unless it has one. */
export const TextInput = ({ className, placeholder, ...props }: TextInputProps) => {
  const { control, className: look } = useControl();
  return (
    <Field.Control
      data-text=""
      placeholder={placeholder ?? control?.label}
      className={cn(look, className)}
      {...props}
    />
  );
};
