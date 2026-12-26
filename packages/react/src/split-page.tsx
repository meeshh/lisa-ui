"use client";
import type { ReactNode } from "react";
import { cn } from "./cn.tsx";
import { ScrollArea } from "./scroll-area.tsx";

export interface SplitPageProps {
  /** Stays above both sides: a `PageHeader`, and figures. */
  top: ReactNode;
  aside: ReactNode;
  children: ReactNode;
}
const SIDE = "@5xl:mt-3 @5xl:min-h-0";
const CONTENT =
  "grid grid-cols-[minmax(0,1fr)] content-start gap-4 px-4 pt-4 @2xl:px-6 @5xl:pt-1 @5xl:pb-6";
/**
 * A whole page like `Split`, whose sides each scroll by themselves under a `top` that stays. Where
 * they stand under each other, or there is little height, the page scrolls as usual. It is as high as
 * the page of an `AppShell`, or else as the window.
 */
export const SplitPage = ({ top, aside, children }: SplitPageProps) => (
  // The margin takes back the room the page leaves at its end: the sides have their own.
  <div className="@5xl:-mb-6 @5xl:flex @5xl:h-[100cqh] @5xl:min-h-[36rem] @5xl:shrink-0 @5xl:flex-col">
    {top}
    <div className="grid grid-cols-[minmax(0,1fr)] @5xl:min-h-0 @5xl:flex-1 @5xl:grid-cols-[minmax(0,1fr)_21.5rem] @5xl:grid-rows-[minmax(0,1fr)]">
      {/* The room between the sides is in the first one, where its bar floats. */}
      <ScrollArea className={SIDE} contentClassName={cn(CONTENT, "@5xl:pe-4")}>
        {children}
      </ScrollArea>
      <ScrollArea
        render={<aside />}
        className={SIDE}
        contentClassName={cn(CONTENT, "pb-6 @5xl:ps-0")}
      >
        {aside}
      </ScrollArea>
    </div>
  </div>
);
