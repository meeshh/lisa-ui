"use client";
import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn.tsx";

type Styled<T> = Omit<T, "className"> & { className?: string };

export interface TabsProps {
  /** Which one is open. The app decides where that is kept, such as in the address. */
  value: string;
  onValueChange: (value: string) => void;
  /** A `TabList`, and a `TabPanel` for each tab. */
  children: ReactNode;
  className?: string;
}
/** The parts of one thing, of which one is in sight. */
export const Tabs = ({ onValueChange, ...props }: TabsProps) => (
  <BaseTabs.Root onValueChange={(value) => onValueChange(String(value))} {...props} />
);
/** Needs a name: `aria-label`. */
export const TabList = ({ className, ...props }: Styled<ComponentProps<typeof BaseTabs.List>>) => (
  <BaseTabs.List
    className={cn(
      "no-scrollbar -mx-2.5 -mb-px flex max-w-[calc(100%+1.25rem)] min-w-0 self-stretch overflow-x-auto",
      className,
    )}
    {...props}
  />
);
export interface TabProps extends Styled<ComponentProps<typeof BaseTabs.Tab>> {
  /** Small behind its name, such as the key that opens it. Not read out. */
  hint?: ReactNode;
}
export const Tab = ({ hint, className, children, ...props }: TabProps) => (
  <BaseTabs.Tab
    className={cn(
      "min-h-11 border-b-2 border-transparent px-2.5 whitespace-nowrap text-soft -outline-offset-2 hover:text-ink data-active:border-primary data-active:font-medium data-active:text-ink",
      className,
    )}
    {...props}
  >
    {children}
    {hint ? (
      <span aria-hidden className="ms-1.5 text-[0.8em] text-soft pointer-coarse:hidden">
        {hint}
      </span>
    ) : null}
  </BaseTabs.Tab>
);
/** `keepMounted` keeps what was typed in a tab that isn't in sight. */
export const TabPanel = (props: Styled<ComponentProps<typeof BaseTabs.Panel>>) => (
  <BaseTabs.Panel {...props} />
);
