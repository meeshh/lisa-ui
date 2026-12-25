"use client";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "./cn.tsx";

export interface TextLinkProps extends useRender.ComponentProps<"a"> {}

/** A link in a text. `render` takes the link of a router, or a button for what opens here. */
export const TextLink = ({ render, className, ...props }: TextLinkProps) =>
  useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(
      { className: cn("text-primary underline-offset-2 hover:underline", className) },
      props,
    ),
  });
