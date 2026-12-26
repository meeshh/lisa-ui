import { type PointerEvent, type RefObject, useLayoutEffect, useRef, useState } from "react";

/** How far the pointer goes before a press is dragging. */
const FAR = 4;
/** How near the edge of what scrolls it has to be to scroll on. */
const NEAR = 40;

const scrollerOf = (element: HTMLElement): HTMLElement | null => {
  for (let at = element.parentElement; at; at = at.parentElement)
    if (/auto|scroll/.test(getComputedStyle(at).overflowY) && at.scrollHeight > at.clientHeight)
      return at;
  return document.scrollingElement as HTMLElement | null;
};
const scrollNear = (scroller: HTMLElement | null, y: number) => {
  if (!scroller) return;
  const page = scroller === document.scrollingElement;
  const { top, bottom } = scroller.getBoundingClientRect();
  const [from, to] = page ? [0, innerHeight] : [Math.max(0, top), Math.min(innerHeight, bottom)];
  const past = Math.min(0, y - from - NEAR) + Math.max(0, y - to + NEAR);
  if (past) scroller.scrollBy(0, Math.max(-14, Math.min(14, past / 4)));
};

/** Where a row that is dragged would go. */
export interface Drop {
  from: number;
  /** Its place once it is there, or null where it already is. */
  to: number | null;
  /** The line it would go to, from the top of the list. */
  top: number;
}
const dropAt = (list: HTMLElement, from: number, y: number): Drop => {
  const rows = [...list.children].map((row) => row.getBoundingClientRect());
  const above = rows.filter(({ top, height }) => top + height / 2 < y).length;
  const to = above > from ? above - 1 : above;
  const line = rows[above]?.top ?? rows.at(-1)?.bottom ?? 0;
  return { from, to: to === from ? null : to, top: line - list.getBoundingClientRect().top };
};

/** Follows one pointer from the grip of a row until it is let go. A short press stays a click. */
export const useSortDrag = (
  list: RefObject<HTMLElement | null>,
  onDrop: (from: number, to: number) => void,
) => {
  const [drop, setDrop] = useState<Drop | null>(null);
  const stop = useRef<(() => void) | null>(null);
  // While a row is held the app may draw again, and what it says then counts.
  const latest = useRef(onDrop);
  useLayoutEffect(() => {
    latest.current = onDrop;
  });
  useLayoutEffect(() => () => stop.current?.(), []);

  const hold = (event: PointerEvent<HTMLElement>, from: number) => {
    if (event.button !== 0 || stop.current) return;
    // Nothing gets marked as text, and the click still comes.
    event.preventDefault();
    const grip: HTMLElement = event.currentTarget;
    grip.setPointerCapture(event.pointerId);
    const start = { x: event.clientX, y: event.clientY };
    const away = new AbortController();
    const { signal } = away;
    let y = start.y;
    let frame = 0;
    let begun = false;
    const look = () => {
      const next = list.current && dropAt(list.current, from, y);
      setDrop((was) => (was && next && was.to === next.to && was.top === next.top ? was : next));
      return next;
    };
    const turn = () => {
      scrollNear(list.current && scrollerOf(list.current), y);
      look();
      frame = requestAnimationFrame(turn);
    };
    stop.current = () => {
      away.abort();
      cancelAnimationFrame(frame);
      stop.current = null;
    };
    const end = (goes: boolean) => {
      const last = begun && goes ? look() : null;
      stop.current?.();
      if (!begun) return;
      setDrop(null);
      // It isn't a click on the grip any more.
      const noClick = (click: Event) => click.stopPropagation();
      addEventListener("click", noClick, { capture: true, once: true });
      setTimeout(() => removeEventListener("click", noClick, { capture: true }), 0);
      if (last && last.to !== null) latest.current(from, last.to);
    };
    grip.addEventListener(
      "pointermove",
      (move) => {
        y = move.clientY;
        if (begun || Math.hypot(move.clientX - start.x, y - start.y) < FAR) return;
        begun = true;
        turn();
      },
      { signal },
    );
    grip.addEventListener("pointerup", () => end(true), { signal });
    grip.addEventListener("pointercancel", () => end(false), { signal });
    // The row went away under the pointer.
    addEventListener("lostpointercapture", () => end(false), { signal });
    // Before whatever else Escape would close.
    addEventListener(
      "keydown",
      (key) => {
        if (key.key !== "Escape" || !begun) return;
        key.preventDefault();
        key.stopImmediatePropagation();
        end(false);
      },
      { signal, capture: true },
    );
  };
  return { drop, hold };
};
