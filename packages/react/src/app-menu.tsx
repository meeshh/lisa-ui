"use client";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { Menu as MenuIcon } from "lucide-react";
import { type KeyboardEvent, type MouseEvent, type ReactNode, use, useId, useRef } from "react";
import { cn } from "./cn.tsx";
import { IconButton } from "./icon-button.tsx";
import { ShellPage } from "./internal/shell.ts";
import { ScrollArea } from "./scroll-area.tsx";

export interface AppMenuProps {
  /** A logo and the name of the app. */
  brand: ReactNode;
  /** Whether it is open on a narrow window. On a wide one it is always there. */
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** On a narrow window, before the button that opens it: `IconButton`s. */
  actions?: ReactNode;
  /** Above the links, such as a search. */
  top?: ReactNode;
  /** Below them and always in sight, such as the account. */
  foot?: ReactNode;
  labels?: { menu?: string; links?: string };
  className?: string;
  /** `AppMenuGroup`s. */
  children: ReactNode;
}

const STEPS: Record<string, 1 | -1> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
/** The arrows go between what Tab reaches as well. */
function rove(event: KeyboardEvent<HTMLElement>) {
  const by = STEPS[event.key];
  // What opens with an arrow has used it already.
  if (!by || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
  const items = [
    ...event.currentTarget.querySelectorAll<HTMLElement>("a[href],button:not(:disabled)"),
  ].filter((one) => one.checkVisibility());
  const at = items.indexOf(event.target as HTMLElement);
  const next = items[(at + by + items.length) % items.length];
  if (at < 0 || !next) return;
  event.preventDefault();
  next.focus();
}

/**
 * The menu of an `AppShell`: beside the page, or a bar above it with a button on a narrow window. A
 * link in it closes it, and the keyboard goes on in the page.
 */
export function AppMenu({
  brand,
  open,
  onOpenChange,
  actions,
  top,
  foot,
  labels,
  className,
  children,
}: AppMenuProps) {
  const page = use(ShellPage);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    rove(event);
    if (event.key !== "Escape" || event.defaultPrevented || !open) return;
    event.preventDefault();
    onOpenChange(false);
    button.current?.focus();
  };
  const onLink = (event: MouseEvent<HTMLElement>) => {
    const link = (event.target as Element).closest("a[href]");
    // Those open another tab or window.
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (open) onOpenChange(false);
    page?.current?.focus({ preventScroll: true });
  };
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: the arrows go between what works without them
    <header
      onKeyDown={onKeyDown}
      onClick={onLink}
      className={cn(
        "frame flex shrink-0 flex-col bg-frame text-ink @6xl/shell:min-h-0 @6xl/shell:w-52",
        className,
      )}
    >
      <div className="flex items-center gap-2.5 px-4 py-2 @6xl/shell:h-16 @6xl/shell:px-5">
        <div className="me-auto flex min-w-0 items-center gap-2.5 truncate font-semibold">
          {brand}
        </div>
        <div className="flex shrink-0 items-center gap-1 @6xl/shell:hidden">
          {actions}
          <IconButton
            ref={button}
            label={labels?.menu ?? "Menu"}
            aria-expanded={open}
            aria-controls={id}
            onClick={() => onOpenChange(!open)}
          >
            <MenuIcon aria-hidden />
          </IconButton>
        </div>
      </div>
      <div
        id={id}
        className={cn(
          "max-h-[75dvh] min-h-0 flex-1 flex-col @6xl/shell:flex @6xl/shell:max-h-none",
          open ? "flex" : "hidden",
        )}
      >
        {top ? <div className="shrink-0 px-2 pb-3">{top}</div> : null}
        <ScrollArea
          tabIndex={-1}
          render={<nav />}
          aria-label={labels?.links ?? "Main"}
          className="flex-1"
          contentClassName="grid gap-4 px-2 pb-3"
        >
          {children}
        </ScrollArea>
        {foot ? <div className="shrink-0 border-t border-line p-2">{foot}</div> : null}
      </div>
    </header>
  );
}

export interface AppMenuGroupProps {
  /** Above its links. */
  name?: ReactNode;
  /** `AppMenuItem`s. */
  children: ReactNode;
}
export function AppMenuGroup({ name, children }: AppMenuGroupProps) {
  const id = useId();
  return (
    <div>
      {name ? (
        <p id={id} className="mb-1 px-3 text-[0.9em] text-soft">
          {name}
        </p>
      ) : null}
      <ul aria-labelledby={name ? id : undefined}>{children}</ul>
    </div>
  );
}

export interface AppMenuLinkProps extends useRender.ComponentProps<"a"> {
  icon?: ReactNode;
  /** At its end, such as how many wait. */
  after?: ReactNode;
}
/**
 * One line of the menu. The page that is open has `aria-current="page"`, which most routers set by
 * themselves. `render` takes the link of a router, or a `button` for what opens here. In an
 * `AppMenuGroup` it stands in an `AppMenuItem`; in the `foot` of the menu by itself.
 */
export const AppMenuLink = ({
  icon,
  after,
  render,
  className,
  children,
  ...props
}: AppMenuLinkProps) =>
  useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(
      {
        className: cn(
          "flex min-h-8 w-full items-center gap-2.5 rounded-md px-3 text-start text-ink/80 hover:bg-raised/70 hover:text-ink aria-expanded:bg-raised aria-expanded:text-ink aria-[current=page]:bg-primary/18 aria-[current=page]:font-medium aria-[current=page]:text-ink pointer-coarse:min-h-11 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-soft aria-[current=page]:[&_svg]:text-primary",
          className,
        ),
        children: (
          <>
            {icon}
            <span className="min-w-0 truncate">{children}</span>
            {after ? <span className="ms-auto shrink-0">{after}</span> : null}
          </>
        ),
      },
      props,
    ),
  });
/** An `AppMenuLink` in a group. */
export const AppMenuItem = (props: AppMenuLinkProps) => (
  <li>
    <AppMenuLink {...props} />
  </li>
);
