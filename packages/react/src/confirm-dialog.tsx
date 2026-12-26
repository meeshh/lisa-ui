"use client";
import { AlertDialog } from "@base-ui/react/alert-dialog";
import type { ReactNode } from "react";
import { Button } from "./button.tsx";
import { cn } from "./cn.tsx";
import type { DialogChange } from "./dialog.tsx";

export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean, change?: DialogChange) => void;
  /** The question. */
  title: ReactNode;
  /** What will happen. */
  children: ReactNode;
  /** The word on the button that does it: what happens, never "OK". */
  action: ReactNode;
  cancelLabel?: ReactNode;
  /** It can't be changed back. */
  danger?: boolean;
  onConfirm: () => void;
  className?: string;
  backdropClassName?: string;
}
/** Asks before something happens. The keyboard starts on Cancel, and a click beside it does nothing. */
export const ConfirmDialog = ({
  open,
  onOpenChange,
  title,
  children,
  action,
  cancelLabel = "Cancel",
  danger = false,
  onConfirm,
  className,
  backdropClassName,
}: ConfirmDialogProps) => (
  <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
    <AlertDialog.Portal>
      <AlertDialog.Backdrop
        className={cn("fixed inset-0 z-(--layer-dialog,40) bg-backdrop", backdropClassName)}
      />
      <AlertDialog.Popup
        className={cn(
          "fixed top-1/2 left-1/2 z-(--layer-dialog,50) w-[calc(100vw-1.5rem)] max-w-md -translate-1/2 rounded-xl border border-line bg-surface p-5 text-ink shadow-dialog outline-none",
          className,
        )}
      >
        <AlertDialog.Title className="text-base font-semibold">{title}</AlertDialog.Title>
        <AlertDialog.Description render={<div />} className="mt-1 mb-6 text-soft">
          {children}
        </AlertDialog.Description>
        <div className="flex justify-end gap-2">
          <AlertDialog.Close render={<Button>{cancelLabel}</Button>} />
          <AlertDialog.Close
            render={
              <Button variant={danger ? "danger" : "primary"} onClick={onConfirm}>
                {action}
              </Button>
            }
          />
        </div>
      </AlertDialog.Popup>
    </AlertDialog.Portal>
  </AlertDialog.Root>
);
