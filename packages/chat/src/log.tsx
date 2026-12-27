"use client";
import { cn } from "@lisa-ui/react/cn";
import { IconButton } from "@lisa-ui/react/icon-button";
import { ArrowDown } from "lucide-react";
import { type ReactNode, useLayoutEffect, useRef, useState } from "react";

export interface ChatLogProps {
  /** What it is, for a screen reader. */
  "aria-label"?: string;
  /** The button that goes back down, while somebody reads further up. */
  latestLabel?: string;
  /** Of the whole: how high it is. In a column it takes the room there is. */
  className?: string;
  /** Of what is in it, such as the room between messages. */
  contentClassName?: string;
  /** Messages, steps and actions, the oldest first. */
  children: ReactNode;
}

/** This close to the end still counts as there. */
const NEAR = 60;

/**
 * A conversation. It goes along with new text, unless somebody scrolled up to read. What is added is
 * read out by itself.
 */
export const ChatLog = ({
  "aria-label": label = "Conversation",
  latestLabel = "To the latest",
  className,
  contentClassName,
  children,
}: ChatLogProps) => {
  const box = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const following = useRef(true);
  /** Where it was last: only going up from there means that somebody reads further up. */
  const top = useRef(0);
  const [away, setAway] = useState(false);
  const toEnd = () => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  };
  useLayoutEffect(() => {
    const area = box.current;
    const inside = content.current;
    if (!area || !inside) return;
    const follow = () => {
      if (!following.current) return;
      area.scrollTop = area.scrollHeight;
      top.current = area.scrollTop;
    };
    follow();
    // Text that is still being written, a picture that loads, a panel that changes its width.
    const sizes = new ResizeObserver(follow);
    sizes.observe(inside);
    sizes.observe(area);
    return () => sizes.disconnect();
  }, []);
  return (
    <div className={cn("relative flex min-h-0 flex-1 flex-col", className)}>
      <div
        ref={box}
        role="log"
        aria-label={label}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: what scrolls has to be reached with the keyboard
        tabIndex={0}
        onScroll={({ currentTarget: area }) => {
          const near = area.scrollHeight - area.scrollTop - area.clientHeight < NEAR;
          // New text may have come in since it went to the end, so being far from it isn't enough.
          if (near) following.current = true;
          else if (area.scrollTop < top.current - 1) following.current = false;
          top.current = area.scrollTop;
          setAway(!following.current);
        }}
        className="flex min-h-0 flex-1 flex-col overflow-y-auto focus-visible:-outline-offset-2"
      >
        <div ref={content} className={cn("grid grid-cols-1 gap-3 p-4", contentClassName)}>
          {children}
        </div>
      </div>
      {away ? (
        <IconButton
          label={latestLabel}
          variant="secondary"
          onClick={() => {
            toEnd();
            box.current?.focus({ preventScroll: true });
          }}
          className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full shadow-popup"
        >
          <ArrowDown aria-hidden />
        </IconButton>
      ) : null}
    </div>
  );
};
