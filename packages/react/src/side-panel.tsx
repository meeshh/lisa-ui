"use client";
import { X } from "lucide-react";
import {
  type AnimationEvent,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  type RefObject,
  use,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cn } from "./cn.tsx";
import { IconButton } from "./icon-button.tsx";
import { ShellPage } from "./internal/shell.ts";
import { ResizeHandle, type ResizeHandleProps } from "./resize-handle.tsx";

export interface SidePanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  /** Beside the title, before Close. */
  actions?: ReactNode;
  /** How wide it is, in pixels, and never more than the page can spare. The app keeps it. */
  width?: number;
  /** Puts a handle on its edge, to change the width. */
  onWidthChange?: (width: number) => void;
  minWidth?: number;
  maxWidth?: number;
  /** The only widths there are. */
  widthStops?: ResizeHandleProps["stops"];
  /** Where a double click on the handle goes. */
  resetWidth?: number;
  labels?: { close?: string; width?: string };
  className?: string;
  /** Under the title, a column of the full height: something in it takes the room, such as a `ScrollArea`. */
  children: ReactNode;
}

type Phase = "there" | "in" | "out" | "gone";
/** It only slides when `open` changes, not when the app starts with it open. */
function usePhase(open: boolean) {
  const [phase, setPhase] = useState<Phase>(open ? "there" : "gone");
  if (open && (phase === "gone" || phase === "out")) setPhase("in");
  if (!open && (phase === "there" || phase === "in")) setPhase("out");
  return [phase, () => setPhase("gone")] as const;
}
function useFocus(
  phase: Phase,
  frame: RefObject<HTMLElement | null>,
  card: RefObject<HTMLElement | null>,
) {
  const page = use(ShellPage);
  useLayoutEffect(() => {
    const at = document.activeElement;
    // Unless something in it took the focus already.
    if (phase === "in" && !card.current?.contains(at)) card.current?.focus({ preventScroll: true });
    // Unless somebody is working on the page already.
    if (phase === "out" && (frame.current?.contains(at) || at === document.body))
      page?.current?.focus({ preventScroll: true });
  }, [phase, page, frame, card]);
}

/**
 * Beside the page of an `AppShell`, which makes room for it as it slides in and stays in use. On a
 * narrow window it covers the page. The keyboard goes into it, and back to the page once it closes.
 */
export function SidePanel({
  open,
  onOpenChange,
  title,
  actions,
  width = 420,
  onWidthChange,
  minWidth = 320,
  maxWidth = 640,
  widthStops,
  resetWidth,
  labels,
  className,
  children,
}: SidePanelProps) {
  const frame = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLElement>(null);
  const titleId = useId();
  const [phase, gone] = usePhase(open);
  useFocus(phase, frame, card);

  if (phase === "gone") return null;
  return (
    <div
      ref={frame}
      data-side-panel={open ? "open" : "closing"}
      // On its way out it is out of use already.
      inert={!open}
      onAnimationEnd={(event: AnimationEvent) => {
        if (event.target === event.currentTarget && !open) gone();
      }}
      style={{ "--panel": `min(${width}px, 45cqi)` } as CSSProperties}
      className={cn(
        "frame absolute inset-0 z-40 flex shrink-0 bg-frame text-ink [--away:100%] rtl:[--away:-100%] @6xl/shell:relative @6xl/shell:inset-auto @6xl/shell:z-auto @6xl/shell:w-(--panel) @6xl/shell:ps-2",
        phase === "in" && "animate-drawer-in @6xl/shell:animate-panel-in",
        phase === "out" && "animate-drawer-out @6xl/shell:animate-panel-out",
      )}
    >
      {onWidthChange ? (
        <ResizeHandle
          aria-label={labels?.width ?? "Width of the panel"}
          side="start"
          value={width}
          onValueChange={onWidthChange}
          min={minWidth}
          max={maxWidth}
          {...(widthStops && { stops: widthStops })}
          {...(resetWidth !== undefined && { resetValue: resetWidth })}
          className="hidden @6xl/shell:grid"
        />
      ) : null}
      <aside
        ref={card}
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          "@container flex min-h-0 min-w-0 flex-1 flex-col overflow-clip bg-canvas outline-none @6xl/shell:rounded-xl @6xl/shell:border @6xl/shell:border-line",
          className,
        )}
      >
        <div className="flex h-16 shrink-0 items-center gap-1 border-b border-line bg-surface ps-4 pe-2">
          <h2 id={titleId} className="me-auto min-w-0 truncate text-base font-semibold">
            {title}
          </h2>
          {actions}
          <IconButton label={labels?.close ?? "Close"} onClick={() => onOpenChange(false)}>
            <X aria-hidden />
          </IconButton>
        </div>
        {children}
      </aside>
    </div>
  );
}

export interface SidePanelTabProps extends Omit<ComponentProps<"button">, "children"> {
  /** What it opens: its name, and what comes out beside it. */
  label: string;
  icon: ReactNode;
  /** Behind the label, such as a `Kbd`. Not read out: `aria-keyshortcuts` is. */
  hint?: ReactNode;
}
/** On the edge of a wide window, to pull a `SidePanel` out. Only while that is closed. */
export const SidePanelTab = ({ label, icon, hint, className, ...props }: SidePanelTabProps) => (
  <button
    type="button"
    aria-label={label}
    className={cn(
      "frame group absolute end-0 top-1/2 z-20 hidden h-14 w-7 -translate-y-1/2 items-center rounded-s-lg bg-frame ps-1 text-ink transition-[width] duration-200 hover:w-9 focus-visible:w-9 @6xl/shell:flex [&>svg]:size-5",
      className,
    )}
    {...props}
  >
    {icon}
    <span
      aria-hidden
      className="pointer-events-none absolute end-full top-1/2 me-2 flex -translate-y-1/2 items-center gap-2 rounded-md border border-field bg-surface px-2.5 py-1.5 whitespace-nowrap opacity-0 shadow-popup transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
    >
      {label} {hint}
    </span>
  </button>
);
