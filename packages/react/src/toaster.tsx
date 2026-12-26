"use client";
import { Toast as Base } from "@base-ui/react/toast";
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from "lucide-react";
import { Button } from "./button.tsx";
import { cn } from "./cn.tsx";
import { IconButton } from "./icon-button.tsx";
import { managers } from "./internal/toasts.ts";
import type { Toast, ToastKind } from "./toast.tsx";

const ICONS = {
  success: <CircleCheck aria-hidden className="text-success" />,
  error: <CircleAlert aria-hidden className="text-danger" />,
  warning: <TriangleAlert aria-hidden className="text-warning" />,
  info: <Info aria-hidden className="text-secondary" />,
};
const iconOf = (type: string | undefined) =>
  type && type in ICONS ? ICONS[type as ToastKind] : null;

const List = ({ closeLabel, className }: { closeLabel: string; className?: string | undefined }) =>
  Base.useToastManager().toasts.map((toast) => (
    <Base.Root
      key={toast.id}
      data-toast=""
      toast={toast}
      swipeDirection={["down", "left", "right"]}
      className={cn(
        "pointer-events-auto flex w-full items-start gap-2.5 rounded-lg border border-line bg-surface py-2.5 ps-3.5 pe-2 text-ink shadow-popup select-none",
        "translate-x-(--toast-swipe-movement-x) translate-y-(--toast-swipe-movement-y) transition-[opacity,translate] duration-200 data-swiping:transition-none",
        "data-ending-style:translate-y-3 data-ending-style:opacity-0 data-starting-style:translate-y-3 data-starting-style:opacity-0 data-limited:hidden",
        className,
      )}
    >
      <Base.Content className="contents">
        <span className="flex h-7 shrink-0 items-center empty:hidden [&_svg]:size-4">
          {iconOf(toast.type)}
        </span>
        <div className="min-w-0 flex-1 py-1 break-words">
          <Base.Title render={<p />} className="font-medium" />
          <Base.Description render={<div />} className="mt-0.5 text-soft" />
        </div>
        <Base.Action render={<Button size="small" />} />
        <Base.Close
          render={
            <IconButton label={closeLabel} className="size-7 pointer-coarse:size-9">
              <X aria-hidden />
            </IconButton>
          }
        />
      </Base.Content>
    </Base.Root>
  ));

export interface ToasterProps {
  /** What `createToast` made. */
  toast: Toast;
  /** How many show at once; the older ones wait behind them. */
  limit?: number;
  labels?: { region?: string; close?: string };
  className?: string;
  /** For each message; `className` is where they stand. */
  toastClassName?: string;
}
/**
 * Where the messages of `toast` show: at the bottom in the middle, over everything. Once in an app.
 * They are read out, wait while somebody points at them or is in them, and F6 goes there.
 */
export const Toaster = ({ toast, limit = 3, labels, className, toastClassName }: ToasterProps) => {
  const manager = managers.get(toast);
  return (
    <Base.Provider limit={limit} {...(manager && { toastManager: manager })}>
      <Base.Portal>
        <Base.Viewport
          aria-label={labels?.region ?? "Messages"}
          className={cn(
            // Above a bar for what is selected, which is at the bottom too.
            "pointer-events-none fixed inset-x-0 bottom-6 z-(--layer-toast,100) mx-auto flex w-[calc(100vw-2rem)] max-w-96 flex-col-reverse gap-2 outline-none in-[body:has([data-bulk-bar])]:bottom-24",
            className,
          )}
        >
          <List closeLabel={labels?.close ?? "Close"} className={toastClassName} />
        </Base.Viewport>
      </Base.Portal>
    </Base.Provider>
  );
};
