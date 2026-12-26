"use client";
import { DirectionProvider } from "@base-ui/react/direction-provider";
import { type ReactNode, useCallback, useState } from "react";

/**
 * Tells Base UI which way the text around a control runs, or its arrows and pointer would go the
 * wrong way from right to left. It is read from the page, so an app has nothing to set up.
 */
export function Directed({
  children,
}: {
  children: (ref: (element: HTMLElement | null) => void) => ReactNode;
}) {
  const [direction, setDirection] = useState<"ltr" | "rtl">("ltr");
  const read = useCallback((element: HTMLElement | null) => {
    if (element) setDirection(getComputedStyle(element).direction === "rtl" ? "rtl" : "ltr");
  }, []);
  return <DirectionProvider direction={direction}>{children(read)}</DirectionProvider>;
}
