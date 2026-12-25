import type { ReactNode } from "react";

/** Panels under each other, over the whole width of the page. */
export const Stack = ({ children }: { children: ReactNode }) => (
  <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-4 px-4 pt-4 @2xl:px-6">
    {children}
  </div>
);
/** The work first, and what belongs to it in a column beside it, or under it on a narrow page. */
export const Split = ({ children, aside }: { children: ReactNode; aside: ReactNode }) => (
  <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-4 px-4 pt-4 @2xl:px-6 @5xl:grid-cols-[minmax(0,1fr)_20rem]">
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4">{children}</div>
    <aside className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4">{aside}</aside>
  </div>
);
