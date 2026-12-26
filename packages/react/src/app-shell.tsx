"use client";
import { type ReactNode, useId, useRef } from "react";
import { cn } from "./cn.tsx";
import { DrawerArea } from "./drawer.tsx";
import { ShellPage } from "./internal/shell.ts";
import { ScrollArea } from "./scroll-area.tsx";

export interface AppShellProps {
  /** An `AppMenu`. */
  menu: ReactNode;
  /** Beside the page: a `SidePanel`, and a `SidePanelTab` while that is closed. */
  panel?: ReactNode;
  /** The first thing the keyboard reaches. */
  skipLabel?: string;
  /** Of the page, for a router that brings people back to where they had scrolled. */
  scrollId?: string;
  className?: string;
  /** The page. Its drawers lie over it, and leave the menu and the panel in use. */
  children: ReactNode;
}

/**
 * The frame of an app: a menu, the page, and a panel beside it. It fills the window. On a narrow one
 * the menu is a bar at the top and the panel covers the page.
 */
export function AppShell({
  menu,
  panel,
  skipLabel = "Skip to content",
  scrollId,
  className,
  children,
}: AppShellProps) {
  const page = useRef<HTMLDivElement>(null);
  const id = useId();
  return (
    <ShellPage value={page}>
      <div className={cn("@container/shell relative isolate h-dvh bg-frame text-ink", className)}>
        {/* What a panel covers is out of use, once that has slid in. */}
        <div className="group/shell flex h-full flex-col @6xl/shell:flex-row">
          <a
            href={`#${id}`}
            className="sr-only focus:not-sr-only focus:absolute focus:start-2 focus:top-2 focus:z-50 focus:rounded-md focus:bg-surface focus:p-3"
          >
            {skipLabel}
          </a>
          <div className={cn("contents", COVERED)}>{menu}</div>
          <div className="flex min-h-0 min-w-0 flex-1 overflow-clip @6xl/shell:relative @6xl/shell:py-2 @6xl/shell:pe-2">
            <DrawerArea className={COVERED}>
              <ScrollArea
                ref={page}
                id={id}
                data-scroll-restoration-id={scrollId}
                render={<main />}
                // The skip link, the menu and a panel put the keyboard here; it is no stop of its own.
                tabIndex={-1}
                className="flex-1 bg-canvas [&>main]:@container-size [&>main]:outline-none @6xl/shell:rounded-xl"
                contentClassName="flex min-h-full flex-col pb-6"
              >
                {children}
              </ScrollArea>
            </DrawerArea>
            {panel}
          </div>
        </div>
      </div>
    </ShellPage>
  );
}
const COVERED =
  "group-has-[[data-side-panel=open]]/shell:invisible group-has-[[data-side-panel=open]]/shell:transition-[visibility] group-has-[[data-side-panel=open]]/shell:duration-[240ms] @6xl/shell:group-has-[[data-side-panel=open]]/shell:visible";
