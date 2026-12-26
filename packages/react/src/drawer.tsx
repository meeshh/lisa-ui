"use client";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  use,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { cn } from "./cn.tsx";
import { Framed } from "./field-group.tsx";
import { IconButton } from "./icon-button.tsx";
import { FIRST_FIELD } from "./internal/popup.ts";

interface Area {
  host: HTMLElement | null;
  /** Takes what is under the drawer out of use, until the function it returns is called. */
  cover: () => () => void;
}
const InArea = createContext<Area | null>(null);

/**
 * The part of the page that drawers lie over. What is beside it stays in use. Without one around it a
 * drawer lies over the whole window.
 */
export function DrawerArea({ className, children }: { className?: string; children: ReactNode }) {
  const [host, setHost] = useState<HTMLElement | null>(null);
  const page = useRef<HTMLDivElement>(null);
  // Several can be open at once; the last one frees the page.
  const covering = useRef(0);
  const cover = useCallback(() => {
    const under = page.current;
    covering.current += 1;
    if (under) under.inert = true;
    return () => {
      covering.current -= 1;
      if (under && !covering.current) under.inert = false;
    };
  }, []);
  const area = useMemo(() => ({ host, cover }), [host, cover]);
  return (
    <div ref={setHost} className={cn("relative isolate flex min-w-0 flex-1", className)}>
      <InArea value={area}>
        <div ref={page} className="contents">
          {children}
        </div>
      </InArea>
    </div>
  );
}

export interface DrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  /** The edge it comes from. */
  side?: "start" | "end";
  /** Beside the title, before Close. */
  actions?: ReactNode;
  wide?: boolean;
  /** The name of the button that closes it. */
  closeLabel?: string;
  /** A `DrawerBody` and `DrawerActions`, in a `DrawerForm` when there is something to send. */
  children: ReactNode;
  /** For the drawer itself. */
  className?: string;
  /** For what lies over the page behind it. */
  backdropClassName?: string;
}

const LEAVING = {
  duration: 200,
  easing: "cubic-bezier(0.4, 0, 0.8, 0.4)",
  fill: "forwards",
} as const;
/**
 * Slides a drawer out after React has taken it away. It works on what is left of it, so an app may
 * also just stop showing it, and it is out of use from the first moment.
 */
function leave(host: HTMLElement, layer: HTMLElement, shade: HTMLElement, panel: HTMLElement) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  // From where it is now: it may be closed while it still comes in.
  const { transform } = getComputedStyle(panel);
  const { opacity } = getComputedStyle(shade);
  const away = getComputedStyle(panel).getPropertyValue("--away");
  const scrolled = [...panel.querySelectorAll("*")]
    .filter((part) => part.scrollTop > 0)
    .map((part) => [part, part.scrollTop] as const);
  queueMicrotask(() => {
    // Still there when React only ran the effects twice, as it does in development.
    if (layer.isConnected || !host.isConnected) return;
    layer.inert = true;
    layer.ariaHidden = "true";
    panel.removeAttribute("role");
    for (const part of [shade, panel]) part.style.animation = "none";
    // Under a drawer that opens in its place.
    host.prepend(layer);
    for (const [part, top] of scrolled) part.scrollTop = top;
    shade.animate({ opacity: [opacity, "0"] }, LEAVING);
    const sliding = panel.animate({ transform: [transform, `translateX(${away})`] }, LEAVING);
    const remove = () => layer.remove();
    sliding.finished.then(remove, remove);
  });
}

/** Where the keyboard goes back to: for an item of a menu, which is gone by then, its button. */
function opener() {
  const at = document.activeElement;
  const menu = at?.closest("[role=menu]");
  if (!menu?.id) return at;
  return document.querySelector(`[aria-controls="${CSS.escape(menu.id)}"]`) ?? at;
}

/** What Escape leaves before it closes the drawer. */
const FIELD = "input,textarea,select,[role=combobox]";

/**
 * Where forms open: from the edge of the `DrawerArea` it is in. Escape, Close or what is behind it
 * closes it; in a field, Escape only leaves the field first. Short questions are a `ConfirmDialog`.
 */
export function Drawer({ open, ...props }: DrawerProps) {
  const area = use(InArea);
  if (!open || (area && !area.host)) return null;
  return <Panel area={area} {...props} />;
}

function Panel({
  area,
  onOpenChange,
  title,
  description,
  side = "end",
  actions,
  wide = false,
  closeLabel = "Close",
  children,
  className,
  backdropClassName,
}: Omit<DrawerProps, "open"> & { area: Area | null }) {
  const layer = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [before] = useState(opener);
  const close = () => onOpenChange(false);

  useLayoutEffect(() => {
    const uncover = area?.cover();
    return () => {
      uncover?.();
      const sheet = panel.current;
      if (layer.current && shade.current && sheet)
        leave(area?.host ?? document.body, layer.current, shade.current, sheet);
      // Back to where it was opened, unless somebody went on beside it meanwhile.
      const now = document.activeElement;
      if (now && now !== document.body && !sheet?.contains(now)) return;
      if (before instanceof HTMLElement) before.focus({ preventScroll: true });
    };
  }, [area, before]);

  const onEscape = (event: Event) => {
    if (event.defaultPrevented) return;
    const at = event.target;
    const inside = at instanceof Element && panel.current?.contains(at);
    // Out of the field first, but still in the drawer; once more closes it.
    if (inside && at.matches(FIELD)) panel.current?.focus({ preventScroll: true });
    // What is beside it has an Escape of its own.
    else if (inside || at === document.body) close();
  };

  return (
    <BaseDialog.Root
      open
      modal={!area}
      disablePointerDismissal
      onOpenChange={(_, { reason, event, cancel }) => {
        // It is this component that closes it, once the app says so.
        cancel();
        if (reason === "escape-key") onEscape(event);
        else if (reason === "close-press") close();
      }}
    >
      <BaseDialog.Portal container={area?.host} className="contents rounded-[inherit]">
        <div
          ref={layer}
          className={cn(
            "inset-0 z-(--layer-drawer,30) flex overflow-clip rounded-[inherit]",
            area ? "absolute" : "fixed",
            side === "end" && "justify-end",
          )}
        >
          <div
            ref={shade}
            aria-hidden
            onClick={close}
            className={cn("absolute inset-0 animate-fade-in bg-backdrop", backdropClassName)}
          />
          <BaseDialog.Popup
            ref={panel}
            // Straight to the first field, so nobody has to click before typing.
            initialFocus={() =>
              panel.current?.querySelector<HTMLElement>(FIRST_FIELD) ?? panel.current
            }
            finalFocus={false}
            className={cn(
              "@container relative flex h-full w-full animate-drawer-in flex-col border-line bg-surface text-ink shadow-drawer outline-none",
              side === "start"
                ? "border-e [--away:-100%] rtl:[--away:100%]"
                : "border-s [--away:100%] rtl:[--away:-100%]",
              wide ? "max-w-2xl" : "max-w-lg",
              className,
            )}
          >
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-line px-5 py-3">
              <div className="min-w-0">
                <BaseDialog.Title className="text-base font-semibold">{title}</BaseDialog.Title>
                {description ? (
                  <BaseDialog.Description className="mt-0.5 text-soft">
                    {description}
                  </BaseDialog.Description>
                ) : null}
              </div>
              <div className="-my-1 -me-2 flex shrink-0 items-center gap-1">
                {actions}
                <BaseDialog.Close
                  render={
                    <IconButton label={closeLabel}>
                      <X aria-hidden />
                    </IconButton>
                  }
                />
              </div>
            </div>
            {children}
          </BaseDialog.Popup>
        </div>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

/** The part of a drawer that scrolls. Its `FieldGroup`s have their frame, with room around it. */
export const DrawerBody = ({ children }: { children: ReactNode }) => (
  <Framed>
    <div className="grid min-h-0 flex-1 content-start gap-4 overflow-y-auto p-5">{children}</div>
  </Framed>
);
/** Its buttons, always in sight below that. */
export const DrawerActions = ({ children }: { children: ReactNode }) => (
  <div className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-line px-5 py-3">
    {children}
  </div>
);
/** A form around both. */
export const DrawerForm = ({ className, ...props }: ComponentProps<"form">) => (
  <form className={cn("flex min-h-0 flex-1 flex-col", className)} {...props} />
);
