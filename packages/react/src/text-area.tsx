"use client";
import { Field } from "@base-ui/react/field";
import type { ComponentProps } from "react";
import { cn } from "./cn.tsx";
import { useControl } from "./internal/frame.ts";

export interface TextAreaProps extends ComponentProps<"textarea"> {}

/**
 * Several lines, as high as what is in them and never lower than `rows`. In a `FormControl` the label
 * comes back over the text, so that two of them can't be mixed up.
 */
export const TextArea = ({ className, placeholder, rows = 3, style, ...props }: TextAreaProps) => {
  const { control, className: look } = useControl();
  const label = control?.label;
  return (
    <span className="group/area block">
      {label ? (
        <span
          aria-hidden
          className="hidden px-(--cell) pt-2 text-[0.9em] text-soft group-has-[textarea:not(:placeholder-shown)]/area:block"
        >
          {label}
        </span>
      ) : null}
      <Field.Control
        data-text=""
        render={
          <textarea
            rows={rows}
            placeholder={placeholder ?? (label || " ")}
            style={{ minHeight: `calc(${rows}lh + 1.25rem)`, ...style }}
            className={cn(
              look,
              "field-sizing-content h-auto resize-none py-2.5 pointer-coarse:h-auto",
              label && "group-has-[textarea:not(:placeholder-shown)]/area:pt-0.5",
              className,
            )}
            {...props}
          />
        }
      />
    </span>
  );
};
