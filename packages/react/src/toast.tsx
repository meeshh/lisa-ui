import { Toast as Base } from "@base-ui/react/toast";
import type { ReactNode } from "react";
import { managers } from "./internal/toasts.ts";

export interface ToastOptions {
  /** One with the same `id` takes the place of the one that is there. */
  id?: string;
  description?: ReactNode;
  /** The one thing to do about it, such as Undo. It closes the message. */
  action?: { label: string; onClick: () => void };
  /** How long it stays, in milliseconds: 5000, or 8000 when something went wrong. 0 is until somebody closes it. */
  duration?: number;
}
export type ToastKind = "success" | "error" | "warning" | "info";
type Say = (title: ReactNode, options?: ToastOptions) => string;
/** Says something from anywhere in the app: `toast("Saved")`, `toast.error("Not saved")`. */
export interface Toast extends Record<ToastKind, Say> {
  (title: ReactNode, options?: ToastOptions): string;
  close: (id: string) => void;
}

/**
 * Makes the `toast` of an app, once and outside its components, so that code that isn't one can use
 * it too. A `Toaster` with it shows what it says; it is a file of its own, so that a page can load it
 * later.
 */
export function createToast(): Toast {
  const manager = Base.createToastManager();
  const say =
    (type?: ToastKind): Say =>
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
