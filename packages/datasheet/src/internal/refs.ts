import { type Ref, useCallback } from "react";

/** One for us and one for the app. */
export const useMergedRefs = <T>(own: { current: T | null }, given: Ref<T> | undefined) =>
  useCallback(
    (node: T) => {
      own.current = node;
      const clean = typeof given === "function" ? given(node) : undefined;
      if (given && typeof given === "object") given.current = node;
      return () => {
        own.current = null;
        if (clean) clean();
        else if (typeof given === "function") given(null);
        else if (given) given.current = null;
      };
    },
    [own, given],
  );
