const HUES = [
  ...(["blue", "royal", "teal", "emerald", "green", "yellow"] as const),
  ...(["orange", "red", "rose", "pink", "purple"] as const),
];
const MEANINGS = ["primary", "secondary", "success", "warning", "danger"] as const;
/** A colour by its name, or one of the theme's that means something. `neutral` is for what matters less. */
export type ChartColor = (typeof HUES)[number] | (typeof MEANINGS)[number] | "neutral";

/** Those beside each other can be told apart, also by somebody who is colour blind. */
const ORDER: readonly ChartColor[] = [
  ...(["royal", "teal", "yellow", "pink", "orange", "emerald", "purple", "rose"] as const),
];
const isHue = (color: ChartColor) => (HUES as readonly ChartColor[]).includes(color);

export const colorAt = (color: ChartColor | undefined, at: number) => {
  const name = color ?? ORDER[at] ?? "neutral";
  if (name === "neutral") return "var(--field)";
  return isHue(name) ? `var(--chart-${name})` : `var(--${name})`;
};
