"use client";
import { Avatar as Base } from "@base-ui/react/avatar";
import type { ComponentProps } from "react";
import { cn } from "./cn.tsx";
import { type VariantProps, variants } from "./internal/variants.ts";

const avatar = variants(
  "grid shrink-0 place-items-center overflow-clip rounded-full bg-primary/10 font-semibold text-primary uppercase select-none",
  {
    variants: {
      size: {
        small: "size-6 text-[0.75em]",
        default: "size-7 text-[0.85em]",
        large: "size-10 text-[1.05em]",
      },
    },
    defaultVariants: { size: "default" },
  },
);

/** The first letters of the first and the last word, whole ones such as é or an emoji too. */
const initials = (name: string) => {
  const words = name.split(/\s+/).filter(Boolean);
  const ends = words.length > 1 ? [words[0], words.at(-1)] : words;
  return ends.map((word) => word?.match(/^\P{M}\p{M}*/u)?.[0] ?? "").join("");
};

export interface AvatarProps
  extends Omit<ComponentProps<"span">, "children">,
    VariantProps<typeof avatar> {
  /** Whose it is: its first letters show where there is no picture. */
  name: string;
  /** A picture. Until it has loaded, and when it can't, the letters stand there. */
  src?: string;
  /** Says the name. Leave it out where the name stands beside it. */
  labelled?: boolean;
}
/** Somebody, as a picture or their first letters. */
export const Avatar = ({ name, src, labelled = false, size, className, ...props }: AvatarProps) => (
  <Base.Root
    {...(labelled ? { role: "img", "aria-label": name, title: name } : { "aria-hidden": true })}
    className={cn(avatar({ size }), className)}
    {...props}
  >
    {src ? <Base.Image src={src} alt="" className="size-full object-cover" /> : null}
    <Base.Fallback>{initials(name)}</Base.Fallback>
  </Base.Root>
);
