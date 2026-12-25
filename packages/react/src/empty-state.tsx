import type { ReactNode } from "react";

/** Nothing is here, or it couldn't be fetched: what that means, and the way on. */
export const EmptyState = ({ title, children }: { title: ReactNode; children?: ReactNode }) => (
  <div className="grid justify-items-start gap-3 px-5 py-10 @2xl:px-6">
    <p className="text-base font-semibold">{title}</p>
    {children ? <div className="max-w-prose text-soft">{children}</div> : null}
  </div>
);
