"use client";
import { Toast as Base } from "@base-ui/react/toast";
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "./button.tsx";
import { cn } from "./cn.tsx";
import { IconButton } from "./icon-button.tsx";

export interface ToastOptions {
  /** One with the same `id` takes the place of the one that is there. */
  id?: string;
  description?: ReactNode;
  /** The one thing to do about it, such as Undo. It closes the message. */
  action?: { label: string; onClick: () => void };
  /** How long it stays, in milliseconds: 5000, or 8000 when something went wrong. 0 is until somebody closes it. */
  duration?: number;
}
type Kind = "success" | "error" | "warning" | "info";
type Say = (title: ReactNode, options?: ToastOptions) => string;
/** Says something from anywhere in the app: `toast("Saved")`, `toast.error("Not saved")`. */
export interface Toast extends Record<Kind, Say> {
  (title: ReactNode, options?: ToastOptions): string;
  close: (id: string) => void;
}
const managers = new WeakMap<Toast, ReturnType<typeof Base.createToastManager>>();

/**
 * Makes the `toast` of an app, once and outside its components, so that code that isn't one can use
 * it too. A `Toaster` with it shows what it says.
 */
export function createToast(): Toast {
  const manager = Base.createToastManager();
  const say =
    (type?: Kind): Say =>
    (title, { id, description, action, duration } = {}) => {
      const made: string = manager.add({
        title,
        description,
        timeout: duration ?? (type === "error" ? 8000 : 5000),
        priority: type === "error" ? "high" : "low",
        ...(id && { id }),
        ...(type && { type }),
        ...(action && {
          actionProps: {
            children: action.label,
            onClick: () => {
              manager.close(made);
              action.onClick();
            },
          },
        }),
      });
      return made;
    };
  const toast = Object.assign(say(), {
    success: say("success"),
    error: say("error"),
    warning: say("warning"),
    info: say("info"),
    close: (id: string) => manager.close(id),
  });
  managers.set(toast, manager);
  return toast;
}

const ICONS = {
  success: <CircleCheck aria-hidden className="text-success" />,
  error: <CircleAlert aria-hidden className="text-danger" />,
  warning: <TriangleAlert aria-hidden className="text-warning" />,
  info: <Info aria-hidden className="text-secondary" />,
};
const iconOf = (type: string | undefined) => (type && type in ICONS ? ICONS[type as Kind] : null);

const List = ({ closeLabel }: { closeLabel: string }) =>
  Base.useToastManager().toasts.map((toast) => (
    <Base.Root
      key={toast.id}
      toast={toast}
      swipeDirection={["down", "left", "right"]}
      className={cn(
        "pointer-events-auto flex w-full items-start gap-2.5 rounded-lg border border-line bg-surface py-2.5 ps-3.5 pe-2 text-ink shadow-popup select-none",
        "translate-x-(--toast-swipe-movement-x) translate-y-(--toast-swipe-movement-y) transition-[opacity,translate] duration-200 data-swiping:transition-none",
        "data-ending-style:translate-y-3 data-ending-style:opacity-0 data-starting-style:translate-y-3 data-starting-style:opacity-0 data-limited:hidden",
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
}
/**
 * Where the messages of `toast` show: at the bottom in the middle, over everything. Once in an app.
 * They are read out, wait while somebody points at them or is in them, and F6 goes there.
 */
export const Toaster = ({ toast, limit = 3, labels, className }: ToasterProps) => {
  const manager = managers.get(toast);
  return (
    <Base.Provider limit={limit} {...(manager && { toastManager: manager })}>
      <Base.Portal>
        <Base.Viewport
          aria-label={labels?.region ?? "Messages"}
          className={cn(
            // Above a bar for what is selected, which is at the bottom too.
            "pointer-events-none fixed inset-x-0 bottom-6 z-[100] mx-auto flex w-[calc(100vw-2rem)] max-w-96 flex-col-reverse gap-2 outline-none in-[body:has([data-bulk-bar])]:bottom-24",
            className,
          )}
        >
          <List closeLabel={labels?.close ?? "Close"} />
        </Base.Viewport>
      </Base.Portal>
    </Base.Provider>
  );
};
