import { LoaderCircle } from "lucide-react";
import { cn } from "./cn.tsx";

/** Something is on its way. `label` is what a screen reader says. */
export const Spinner = ({ label, className }: { label: string; className?: string }) => (
  <span role="status" className={cn("inline-flex text-soft", className)}>
    <LoaderCircle aria-hidden className="size-4 animate-spin" />
    <span className="sr-only">{label}</span>
  </span>
);
