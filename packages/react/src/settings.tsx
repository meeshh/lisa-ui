"use client";
import { Field } from "@base-ui/react/field";
import type { ReactNode } from "react";
import { cn } from "./cn.tsx";

/** What can be set, in a `Panel` that is `flush`: `SettingRow`s with a line between them. */
export const SettingList = ({ children }: { children: ReactNode }) => <ul>{children}</ul>;

export interface SettingRowProps {
  /** What is set. It is the name of the control. */
  name: ReactNode;
  /** What it does, in a sentence. It is read with the control. */
  description?: ReactNode;
  /** Before the name, such as an `IconChip`. */
  icon?: ReactNode;
  /** Nobody can change it now. The description says why. */
  disabled?: boolean;
  /**
   * What it is set with, at the end or under the words where there is no room: a `Switch` without a
   * label, `Select`, `SegmentedControl`, `Slider` or a field, or a `Button` with words of its own.
   */
  children?: ReactNode;
  className?: string;
}
/** One setting. It works at once: what waits to be saved is a form. */
export const SettingRow = ({
  name,
  description,
  icon,
  disabled = false,
  children,
  className,
}: SettingRowProps) => (
  <Field.Root
    render={<li />}
    disabled={disabled}
    className={cn(
      "flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-line px-5 py-3 last:border-0 @2xl:px-6",
      className,
    )}
  >
    <div className="flex min-w-0 flex-1 basis-36 items-center gap-3">
      {icon}
      <div className="min-w-0 break-words">
        <Field.Label className="block font-medium">{name}</Field.Label>
        {description ? (
          <Field.Description className="text-soft">{description}</Field.Description>
        ) : null}
      </div>
    </div>
    {children ? <div className="flex max-w-full items-center gap-2">{children}</div> : null}
  </Field.Root>
);
