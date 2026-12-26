"use client";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import { type ReactNode, useRef } from "react";
import { cn } from "./cn.tsx";
import { IconButton } from "./icon-button.tsx";
import { FIRST_FIELD } from "./internal/popup.ts";

/**
 * Why it opens or closes, as Base UI says it: `reason`, `event`, and `cancel()` to leave it as it is.
 * With `allowPropagation()` an Escape goes on to the app's own keys.
 */
export type DialogChange = BaseDialog.Root.ChangeEventDetails;

export interface DialogFrameProps {
  open: boolean;
  onOpenChange: (open: boolean, change?: DialogChange) => void;
  /** Its name, where it has no `DialogTitle`. */
  "aria-label"?: string;
  className?: string;
  backdropClassName?: string;
  /** Everything in it, a way to close it too: `DialogClose`. */
  children: ReactNode;
}
/** A dialog without a header, for an app that has one of its own. Otherwise take `Dialog`. */
export const DialogFrame = ({
  open,
  onOpenChange,
  className,
  backdropClassName,
  children,
  ...props
}: DialogFrameProps) => {
  const popup = useRef<HTMLDivElement>(null);
  /** What took the keyboard by itself (`autoFocus`) keeps it. */
  const start = () => {
    const at = document.activeElement;
    if (at instanceof HTMLElement && at !== popup.current && popup.current?.contains(at)) return at;
    return popup.current?.querySelector<HTMLElement>(FIRST_FIELD) ?? popup.current;
  };
  return (
    <BaseDialog.Root open={open} onOpenChange={onOpenChange}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop
          className={cn("fixed inset-0 z-(--layer-dialog,40) bg-backdrop", backdropClassName)}
        />
        <BaseDialog.Popup
          ref={popup}
          initialFocus={start}
          className={cn(
            "fixed top-1/2 left-1/2 z-(--layer-dialog,50) max-h-[92dvh] w-[calc(100vw-1.5rem)] max-w-lg -translate-1/2 overflow-y-auto rounded-xl border border-line bg-surface p-5 text-ink shadow-dialog outline-none",
            className,
          )}
          {...props}
        >
          {children}
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
};
/** Names a `DialogFrame`. Another element with `render`. */
export const DialogTitle = BaseDialog.Title;
/** Closes a `DialogFrame`. The app's own button with `render`. */
export const DialogClose = BaseDialog.Close;

export interface DialogProps extends Omit<DialogFrameProps, "aria-label"> {
  title: ReactNode;
  description?: ReactNode;
  /** The name of the button that closes it. */
  closeLabel?: string;
}
/** A short question or answer in the middle. Forms open in a `Drawer`. */
export const Dialog = ({
  title,
  description,
  closeLabel = "Close",
  children,
  ...frame
}: DialogProps) => (
  <DialogFrame {...frame}>
    <div className="mb-4 flex items-start justify-between gap-4">
      <div>
        <DialogTitle className="text-base font-semibold">{title}</DialogTitle>
        {description ? (
          <BaseDialog.Description className="mt-0.5 text-soft">
            {description}
          </BaseDialog.Description>
        ) : null}
      </div>
      <DialogClose
        render={
          <IconButton label={closeLabel} className="-me-2 -mt-1">
            <X aria-hidden />
          </IconButton>
        }
      />
    </div>
    {children}
  </DialogFrame>
);
