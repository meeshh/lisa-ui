import { cn } from "./cn.tsx";

const TONES = {
  primary: "bg-primary",
  secondary: "bg-secondary",
  tertiary: "bg-tertiary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  neutral: "bg-field",
};
export interface DistributionBarProps {
  parts: readonly { key: string; value: number; tone: keyof typeof TONES }[];
  className?: string;
}
/** How a whole is divided. Only a picture: the numbers belong beside it, in words. */
export const DistributionBar = ({ parts, className }: DistributionBarProps) => (
  <div aria-hidden className={cn("flex h-3 gap-0.5", className)}>
    {parts.map(({ key, value, tone }) =>
      value ? (
        <span
          key={key}
          className={cn("min-w-1 rounded-[2px]", TONES[tone])}
          style={{ flexGrow: value }}
        />
      ) : null,
    )}
  </div>
);
