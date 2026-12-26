import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn.tsx";

export interface PageMessageProps extends Omit<ComponentProps<"div">, "title"> {
  title: ReactNode;
  /** Which heading the title is: 1 where it is all there is on the page. */
  level?: 1 | 2 | 3;
  /** Above the title: an icon or a drawing. Only for the eye. */
  icon?: ReactNode;
  /** The way on: buttons, of which one is primary. */
  actions?: ReactNode;
  /** Below those, such as details. */
  more?: ReactNode;
  /** What it means. */
  children?: ReactNode;
}
/**
 * One message in the middle of the page, such as when something wasn't found. It takes the height
 * that is left in an `AppShell` or another column. For the whole window give it `min-h-dvh`. Where a
 * list is empty it is an `EmptyState`.
 */
export const PageMessage = ({
  title,
  level = 1,
  icon,
  actions,
  more,
  className,
  children,
  ...props
}: PageMessageProps) => {
  const Heading = `h${level}` as const;
  return (
    <div className={cn("grid grow place-items-center px-5 py-10", className)} {...props}>
      <div className="grid w-full max-w-md grid-cols-[minmax(0,1fr)] justify-items-center gap-3 text-center">
        {icon ? (
          <div aria-hidden className="mb-2 text-soft [&>svg]:size-10 [&>svg]:stroke-[1.5]">
            {icon}
          </div>
        ) : null}
        <Heading className="max-w-full text-lg font-semibold text-balance break-words">
          {title}
        </Heading>
        {children ? <div className="text-balance text-soft">{children}</div> : null}
        {actions ? <div className="mt-3 flex flex-wrap justify-center gap-2">{actions}</div> : null}
        {more}
      </div>
    </div>
  );
};
