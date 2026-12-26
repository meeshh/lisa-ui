import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn.tsx";
import { type VariantProps, variants } from "./internal/variants.ts";

const notice = variants(
  "flex flex-wrap items-start gap-x-3 gap-y-2 rounded-lg border border-line px-3 py-2.5",
  {
    variants: {
      tone: {
        info: "bg-secondary/8 [--tone:var(--secondary)]",
        success: "bg-success/8 [--tone:var(--success)]",
        warning: "bg-warning/8 [--tone:var(--warning)]",
        danger: "bg-danger/8 [--tone:var(--danger)]",
      },
    },
  },
);
const ICONS = {
  info: <Info />,
  success: <CircleCheck />,
  warning: <TriangleAlert />,
  danger: <CircleAlert />,
};

export interface NoticeProps
  extends Omit<ComponentProps<"div">, "title" | "role">,
    VariantProps<typeof notice> {
  tone?: keyof typeof ICONS;
  /** What it is about, in a few words. */
  title?: ReactNode;
  /** In place of the icon of its tone. */
  icon?: ReactNode;
  /** What can be done about it, such as a small `Button`. */
  action?: ReactNode;
  /**
   * For one that comes up while somebody is at work: `polite` is read aloud when there is a pause,
   * `assertive` at once. One that was there from the start needs neither.
   */
  live?: "off" | "polite" | "assertive";
}
const ROLES = { off: undefined, polite: "status", assertive: "alert" } as const;

/** A message that stays in the page. Its words say how bad it is, not only its colour. */
export const Notice = ({
  tone = "info",
  title,
  icon,
  action,
  live = "off",
  className,
  children,
  ...props
}: NoticeProps) => (
  <div role={ROLES[live]} className={cn(notice({ tone }), className)} {...props}>
    <div className="flex min-w-0 flex-1 basis-56 items-start gap-2.5">
      <span aria-hidden className="flex h-[1lh] shrink-0 items-center text-(--tone) [&_svg]:size-4">
        {icon ?? ICONS[tone]}
      </span>
      <div className="min-w-0 break-words">
        {title ? <p className="font-medium">{title}</p> : null}
        {children}
      </div>
    </div>
    {action ? <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div> : null}
  </div>
);
