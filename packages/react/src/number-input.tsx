"use client";
import { Field } from "@base-ui/react/field";
import { typedNumber, withCents } from "@lisa-ui/utils/numbers";
import { type ComponentProps, useState } from "react";
import { cn } from "./cn.tsx";
import { useControl } from "./internal/frame.ts";

export interface NumberInputProps extends Omit<ComponentProps<"input">, "value" | "onChange"> {
  value: number | null;
  onValueChange: (value: number | null) => void;
  /** Shows at least two decimals, so prices line up. */
  cents?: boolean;
}

const shown = (value: number | null, cents: boolean) => {
  if (value === null) return "";
  return cents ? withCents(value) : String(value);
};

/** A number to type. Keeps what is being typed ("12." or empty) apart from what it stands for. */
export function NumberInput({
  value,
  onValueChange,
  cents = false,
  className,
  onFocus,
  onBlur,
  ...props
}: NumberInputProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const { className: look } = useControl();
  return (
    <Field.Control
      type="text"
      inputMode="decimal"
      autoComplete="off"
      {...props}
      value={draft ?? shown(value, cents)}
      onFocus={(event) => {
        event.target.select();
        onFocus?.(event);
      }}
      onChange={(event) => {
        const typed = typedNumber(event.target.value);
        if (!typed) return;
        setDraft(typed.text);
        onValueChange(typed.value);
      }}
      onBlur={(event) => {
        setDraft(null);
        onBlur?.(event);
      }}
      className={cn(look, "tabular-nums", className)}
    />
  );
}
