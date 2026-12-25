"use client";
import { useLayoutEffect, useRef, useState } from "react";

interface Options<T> {
  value: T;
  onValueChange: (value: T) => void;
  /** How many steps back it remembers. */
  steps?: number;
}
const PAUSE = 1500;

/**
 * Remembers what a value was before each change. Every change goes through `apply`; one that gives
 * back the same value is none.
 */
export const useUndo = <T,>({ value, onValueChange, steps = 100 }: Options<T>) => {
  // Two changes can come before it is drawn again, and the second goes on from the first.
  const now = useRef(value);
  useLayoutEffect(() => {
    now.current = value;
  });
  const past = useRef<T[]>([]);
  const future = useRef<T[]>([]);
  const last = useRef<{ typing: string | undefined; at: number }>({ typing: undefined, at: 0 });
  const [can, setCan] = useState({ undo: false, redo: false });
  const put = (next: T) => {
    now.current = next;
    onValueChange(next);
    setCan({ undo: past.current.length > 0, redo: future.current.length > 0 });
  };
  /** Changes with the same `typing` shortly after each other are one step, not one for each letter. */
  const apply = (change: (value: T) => T, typing?: string) => {
    const before = now.current;
    const next = change(before);
    if (Object.is(next, before)) return;
    const goesOn =
      typing !== undefined &&
      typing === last.current.typing &&
      Date.now() - last.current.at < PAUSE;
    if (!goesOn) past.current = [...past.current, before].slice(-steps);
    last.current = { typing, at: Date.now() };
    future.current = [];
    put(next);
  };
  const step = (from: typeof past, to: typeof past) => () => {
    if (!from.current.length) return;
    const next = from.current.at(-1) as T;
    from.current = from.current.slice(0, -1);
    to.current = [...to.current, now.current];
    last.current = { typing: undefined, at: 0 };
    put(next);
  };
  return {
    apply,
    undo: step(past, future),
    redo: step(future, past),
    canUndo: can.undo,
    canRedo: can.redo,
  };
};
