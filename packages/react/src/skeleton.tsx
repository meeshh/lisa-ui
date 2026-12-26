import { cn } from "./cn.tsx";

export interface SkeletonProps {
  /** As high as this many lines of text, the last one shorter. */
  lines?: number;
  /** For something else than text: its size and corners, such as `size-8 rounded-full`. */
  className?: string;
}
const BAR = "animate-pulse rounded-sm bg-line forced-colors:border";

/**
 * Holds the place of what is loading, so that nothing jumps once it is there. It isn't read aloud: a
 * `Spinner` beside it, or `aria-busy` on what it is in, says that something is on its way.
 */
export const Skeleton = ({ lines, className }: SkeletonProps) =>
  lines ? (
    <div aria-hidden className={className}>
      {Array.from({ length: lines }, (_, at) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: they are all alike and never move
        <div key={at} className="flex h-[1lh] items-center">
          <div className={cn(BAR, "h-[0.7em] w-full", lines > 1 && at === lines - 1 && "w-3/5")} />
        </div>
      ))}
    </div>
  ) : (
    <div aria-hidden className={cn(BAR, "h-4", className)} />
  );
