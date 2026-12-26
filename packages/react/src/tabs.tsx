"use client";
import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn.tsx";
import { tabClass, tabListClass } from "./internal/tab-look.ts";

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
  <BaseTabs.List className={cn(tabListClass, className)} {...props} />
);
export interface TabProps extends Styled<ComponentProps<typeof BaseTabs.Tab>> {
  /** Small behind its name, such as the key that opens it. Not read out. */
  hint?: ReactNode;
}
export const Tab = ({ hint, className, children, ...props }: TabProps) => (
  <BaseTabs.Tab className={cn(tabClass, className)} {...props}>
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
